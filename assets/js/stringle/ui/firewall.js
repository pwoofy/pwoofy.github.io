import { D } from '../bignum.js';
import { FIREWALL_MILESTONES, FIREWALL_UPGRADES, REBOOT_UPGRADES } from '../data.js';
import {
  buyMaxFirewallUpgrades,
  buyMaxRebootUpgrades,
  executeFirewallStrike,
  getAutoBattlerIntervalMs,
  getAutoBattlerLevel,
  getFirewallEnemyStats,
  getFirewallEverMax,
  getFirewallMaxHp,
  getFirewallSynergyMult,
  getFirewallUpgradeCost,
  getGauntletSize,
  getPendingRC,
  getRebootPassiveMult,
  getRebootUpgradeCost,
  isItemAutoOn,
  performReboot,
  runFirewallAutobuyer,
  setCategoryAuto,
  startFirewallStage,
  toggleItemAuto
} from '../engine.js';
import { formatMult, formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initFirewall(ctx) {
  let lastLog = 'click strike to roll a raw 16-char string and attack.';
  let lastString = '----------------';
  let lastStrikeTime = 0;
  let lastAutoBuyTime = 0;

  const el = {
    fpDisplay: document.getElementById('fw-fp-display'),
    synergyDisplay: document.getElementById('fw-synergy-display'),
    stageLabel: document.getElementById('fw-stage-label'),
    prevStageBtn: document.getElementById('fw-prev-stage'),
    nextStageBtn: document.getElementById('fw-next-stage'),
    gauntletLabel: document.getElementById('fw-gauntlet-label'),
    playerHpText: document.getElementById('fw-player-hp-text'),
    playerHpFill: document.getElementById('fw-player-hp-fill'),
    enemyHpText: document.getElementById('fw-enemy-hp-text'),
    enemyHpFill: document.getElementById('fw-enemy-hp-fill'),
    enemyStats: document.getElementById('fw-enemy-stats'),
    strikeStr: document.getElementById('fw-strike-str'),
    combatLog: document.getElementById('fw-combat-log'),
    strikeBtn: document.getElementById('fw-strike-btn'),
    autoBtn: document.getElementById('fw-auto-btn'),
    restartBtn: document.getElementById('fw-restart-btn'),
    toggleAllAutoBtn: document.getElementById('toggle-all-fw-auto'),
    buyMaxBtn: document.getElementById('buy-max-fw-btn'),
    upgradesList: document.getElementById('fw-upgrades-list'),
    milestonesList: document.getElementById('fw-milestones-list'),
    rebootTabBtn: document.getElementById('fw-reboot-tab-btn'),
    rcDisplay: document.getElementById('fw-rc-display'),
    rcBoost: document.getElementById('fw-rc-boost'),
    rebootBtn: document.getElementById('fw-reboot-btn'),
    buyMaxRcBtn: document.getElementById('buy-max-rc-btn'),
    rebootList: document.getElementById('fw-reboot-list')
  };

  function render() {
    const state = ctx.getState();
    const everMax = getFirewallEverMax(state);
    const maxHp = getFirewallMaxHp(state);
    const enemy = getFirewallEnemyStats(state.firewallStage, state);
    const gauntletSize = getGauntletSize(state);

    if (D(state.firewallPlayerHp).lte(0) || D(state.firewallPlayerHp).gt(maxHp)) state.firewallPlayerHp = maxHp;
    if (D(state.firewallEnemyHp).lte(0) || D(state.firewallEnemyHp).gt(enemy.hp)) state.firewallEnemyHp = enemy.hp;

    el.fpDisplay.textContent = formatNum(state.firewallPoints || 0);
    el.synergyDisplay.textContent = `×${formatMult(getFirewallSynergyMult(state))}`;
    el.stageLabel.textContent = `stage ${state.firewallStage} / ${state.firewallMaxStage}`;
    el.gauntletLabel.textContent = `enemy (${state.firewallWinsOnStage}/${gauntletSize})`;
    el.prevStageBtn.disabled = state.firewallStage <= 1;
    el.nextStageBtn.disabled = state.firewallStage >= state.firewallMaxStage;

    const pPct = Math.max(0, Math.min(100, D(state.firewallPlayerHp).div(maxHp).toNumber() * 100));
    const ePct = Math.max(0, Math.min(100, D(state.firewallEnemyHp).div(enemy.hp).toNumber() * 100));
    el.playerHpText.textContent = `${formatNum(state.firewallPlayerHp)} / ${formatNum(maxHp)}`;
    el.playerHpFill.style.width = `${pPct}%`;
    el.enemyHpText.textContent = `${formatNum(state.firewallEnemyHp)} / ${formatNum(enemy.hp)}`;
    el.enemyHpFill.style.width = `${ePct}%`;
    el.enemyStats.textContent = `ATK: ${formatNum(enemy.atk)} | DEF: ${formatNum(enemy.def)} | +${formatNum(enemy.fpReward)} FP`;

    el.strikeStr.textContent = lastString;
    el.combatLog.textContent = lastLog;

    const abLvl = getAutoBattlerLevel(state);
    el.autoBtn.classList.toggle('hidden', abLvl <= 0);
    if (abLvl > 0) {
      el.autoBtn.textContent = `auto lv.${abLvl}: ${state.firewallAutoEnabled ? 'on' : 'off'}`;
      el.autoBtn.classList.toggle('active-toggle', state.firewallAutoEnabled);
    }

    el.rebootTabBtn.classList.toggle('hidden', everMax < 25);

    const hasFpAuto = everMax >= 50;
    const visibleUpgrades = FIREWALL_UPGRADES.filter((u) => !u.reqStage || everMax >= u.reqStage);
    const fwKeys = visibleUpgrades.map((u) => `fw:${u.id}`);
    const anyOn = fwKeys.some((k) => isItemAutoOn(state, k));
    el.toggleAllAutoBtn.classList.toggle('hidden', !hasFpAuto);
    el.toggleAllAutoBtn.textContent = anyOn ? 'auto: all off' : 'auto: all on';

    el.upgradesList.innerHTML = '';
    for (const upg of visibleUpgrades) {
      const level = state.firewallUpgrades[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getFirewallUpgradeCost(upg.id, level);
      const canAfford = !isMax && D(state.firewallPoints).gte(cost);
      const autoKey = `fw:${upg.id}`;
      const autoOn = isItemAutoOn(state, autoKey);

      const card = document.createElement('div');
      card.className = 'fw-upg-card';
      card.innerHTML = `
        <div class="fw-upg-info">
          <span class="fw-upg-title fw-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="fw-upg-desc">${upg.desc}</span>
        </div>
        <div class="fw-upg-right">
          <span class="cost-label fw-text">${isMax ? 'maxed' : `${formatNum(cost)} FP`}</span>
          <div style="display:flex;gap:4px;">
            ${hasFpAuto ? `<button class="auto-mini-btn ${autoOn ? 'auto-on' : ''}">${autoOn ? 'on' : 'off'}</button>` : ''}
            <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
          </div>
        </div>
      `;

      const aBtn = card.querySelector('.auto-mini-btn');
      if (aBtn) {
        aBtn.addEventListener('click', () => {
          toggleItemAuto(state, autoKey);
          saveState(state);
          render();
        });
      }

      card.querySelector('.buy-btn').addEventListener('click', () => {
        if (D(state.firewallPoints).lt(cost) || isMax) return;
        state.firewallPoints = D(state.firewallPoints).sub(cost);
        state.firewallUpgrades[upg.id] = level + 1;
        if (upg.id === 'maxHp') state.firewallPlayerHp = D(state.firewallPlayerHp).add(30);
        saveState(state);
        render();
      });

      el.upgradesList.appendChild(card);
    }

    el.milestonesList.innerHTML = '';
    for (const m of FIREWALL_MILESTONES) {
      const done = everMax >= m.stage;
      const row = document.createElement('div');
      row.className = `milestone-row ${done ? 'done' : ''}`;
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title fw-text">stage ${m.stage} — ${m.name}</span>
          <span class="list-row-sub">${m.desc}</span>
        </div>
        <span class="milestone-badge">${done ? 'UNLOCKED' : 'LOCKED'}</span>
      `;
      el.milestonesList.appendChild(row);
    }

    const pendingRc = getPendingRC(state);
    el.rcDisplay.textContent = formatNum(state.rebootCycles || 0);
    el.rcBoost.textContent = `(×${formatMult(getRebootPassiveMult(state))} FP & ATK/DEF)`;
    el.rebootBtn.textContent = `reboot (+${formatNum(pendingRc)} RC)`;
    el.rebootBtn.disabled = pendingRc.lte(0);

    el.rebootList.innerHTML = '';
    for (const upg of REBOOT_UPGRADES) {
      const level = state.rebootUpgrades?.[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getRebootUpgradeCost(upg.id, level);
      const canAfford = !isMax && D(state.rebootCycles || 0).gte(cost);

      const card = document.createElement('div');
      card.className = 'fw-upg-card';
      card.innerHTML = `
        <div class="fw-upg-info">
          <span class="fw-upg-title fw-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="fw-upg-desc">${upg.desc}</span>
        </div>
        <div class="fw-upg-right">
          <span class="cost-label fw-text">${isMax ? 'maxed' : `${formatNum(cost)} RC`}</span>
          <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;

      card.querySelector('.buy-btn').addEventListener('click', () => {
        if (D(state.rebootCycles || 0).lt(cost) || isMax) return;
        state.rebootCycles = D(state.rebootCycles || 0).sub(cost);
        state.rebootUpgrades[upg.id] = level + 1;
        saveState(state);
        render();
      });

      el.rebootList.appendChild(card);
    }
  }

  function tick(now) {
    const state = ctx.getState();
    if ((state.reAscensionUpgrades.theFirewall || 0) <= 0) return;

    const interval = getAutoBattlerIntervalMs(state);
    if (interval > 0 && state.firewallAutoEnabled && now - lastStrikeTime >= interval) {
      lastStrikeTime = now;
      const res = executeFirewallStrike(state);
      lastString = res.str;
      lastLog = res.log;
      render();
      if (res.stageCleared) ctx.renderHeader();
    }

    if (now - lastAutoBuyTime >= 250) {
      lastAutoBuyTime = now;
      if (runFirewallAutobuyer(state)) render();
    }
  }

  document.querySelectorAll('.fw-subtab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.fw-subtab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const t = btn.dataset.fwTab;
      document.getElementById('fw-tab-upgrades').classList.toggle('hidden', t !== 'upgrades');
      document.getElementById('fw-tab-milestones').classList.toggle('hidden', t !== 'milestones');
      document.getElementById('fw-tab-reboot').classList.toggle('hidden', t !== 'reboot');
    });
  });

  el.strikeBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const res = executeFirewallStrike(state);
    lastString = res.str;
    lastLog = res.log;
    saveState(state);
    render();
    if (res.stageCleared) ctx.renderAll();
  });

  el.autoBtn.addEventListener('click', () => {
    const state = ctx.getState();
    state.firewallAutoEnabled = !state.firewallAutoEnabled;
    saveState(state);
    render();
  });

  el.restartBtn.addEventListener('click', () => {
    const state = ctx.getState();
    startFirewallStage(state, state.firewallStage);
    lastLog = `restarted stage ${state.firewallStage}. HP restored.`;
    saveState(state);
    render();
  });

  el.prevStageBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if (state.firewallStage <= 1) return;
    startFirewallStage(state, state.firewallStage - 1);
    saveState(state);
    render();
  });

  el.nextStageBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if (state.firewallStage >= state.firewallMaxStage) return;
    startFirewallStage(state, state.firewallStage + 1);
    saveState(state);
    render();
  });

  el.toggleAllAutoBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const everMax = getFirewallEverMax(state);
    const keys = FIREWALL_UPGRADES.filter((u) => !u.reqStage || everMax >= u.reqStage).map((u) => `fw:${u.id}`);
    const anyOn = keys.some((k) => isItemAutoOn(state, k));
    setCategoryAuto(state, keys, !anyOn);
    saveState(state);
    render();
  });

  el.buyMaxBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if (buyMaxFirewallUpgrades(state)) {
      saveState(state);
      render();
    }
  });

  el.rebootBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const pending = getPendingRC(state);
    if (pending.lte(0)) return;
    if (!confirm(`reboot firewall for +${formatNum(pending)} RC? resets only firewall stage, FP, and FP upgrades.`)) return;
    if (performReboot(state)) {
      lastLog = `rebooted for +${formatNum(pending)} RC!`;
      saveState(state);
      render();
    }
  });

  el.buyMaxRcBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if (buyMaxRebootUpgrades(state)) {
      saveState(state);
      render();
    }
  });

  return { render, tick };
}
