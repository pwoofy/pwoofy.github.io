import { D } from '../bignum.js';
import { MAX_LENGTH, PHANTASM_UPGRADES, REINCARNATE_CS_REQ, REINCARNATION_JOKERS, SLOT_ENCHANTS } from '../data.js';
import {
  BOSS_BLINDS,
  MAX_JOKERS,
  buyJoker,
  enchantSlot,
  getAnteTarget,
  getMaxRollsPerRound,
  getPhantasmUpgradeCost,
  isReincarnated,
  leaveJokerShop,
  performReincarnation,
  pickBossBlind,
  rerollJokerShop,
  rollJokerShop,
  sellJoker,
  startNewReincarnationRun
} from '../engine.js';
import { formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initReincarnate(ctx) {
  let selectedEnchant = 'gold';
  let lastTriggerMsg = 'roll to score against the Ante target!';

  const anteBanner = document.getElementById('ante-banner');
  const anteInfo = document.getElementById('ante-info-line');
  const anteTriggers = document.getElementById('ante-triggers-line');
  const runOverBox = document.getElementById('run-over-box');
  const runOverStats = document.getElementById('run-over-stats');
  const newRunBtn = document.getElementById('new-run-btn');
  const shopPhaseBox = document.getElementById('reinc-shop-phase-box');
  const nextRoundBtn = document.getElementById('reinc-next-round-btn');
  const bossPickBox = document.getElementById('reinc-boss-pick-box');
  const bossChoicesEl = document.getElementById('reinc-boss-choices');
  const jokerShopWrap = document.getElementById('joker-shop-wrap');

  const jokersCount = document.getElementById('jokers-count');
  const ownedJokersList = document.getElementById('owned-jokers-list');
  const jokersShopList = document.getElementById('jokers-list');
  const rerollShopBtn = document.getElementById('reroll-jokers-btn');
  const phantasmList = document.getElementById('phantasm-upgrades-list');

  const enchantPicker = document.getElementById('enchant-picker');
  const enchantSlots = document.getElementById('enchant-slots-grid');
  const reincarnateBox = document.getElementById('reincarnate-box');
  const reincarnateBtn = document.getElementById('reincarnate-btn');

  function setLastRollReport(report) {
    if (!report) return;
    const parts = [];
    if (report.triggers.length > 0) parts.push(report.triggers.join(' · '));
    if (report.shattered.length > 0) parts.push(`GLASS SHATTERED: slot ${report.shattered.join(', ')}`);
    if (report.roundCleared) parts.push(`ROUND CLEARED! +${formatNum(report.soulGained)} Soul (Shop Refreshed)`);
    else if (report.roundFailed) parts.push(`RUN OVER! Earned +${formatNum(report.phantasmGained)} Phantasm.`);
    lastTriggerMsg = parts.length > 0 ? parts.join(' | ') : `scored +${formatNum(report.score)}`;
  }

  function render() {
    const state = ctx.getState();
    const reinc = isReincarnated(state);

    if (reincarnateBox && reincarnateBtn) {
      reincarnateBox.classList.toggle('hidden', reinc || (state.totalCrystallizations || 0) <= 0);
      reincarnateBtn.disabled = D(state.crystalPoints || 0).lt(REINCARNATE_CS_REQ);
    }

    if (anteBanner) {
      anteBanner.classList.toggle('hidden', !reinc);
      if (reinc) {
        const phase = state.runPhase || 'playing';
        const bossDef = BOSS_BLINDS.find((b) => b.id === state.activeBossBlind);
        const target = getAnteTarget(state.ante || 0, state.anteRound || 1, state.activeBossBlind);
        const curScore = D(state.anteScore || 0);
        const pct = target.gt(0) ? Math.max(0, Math.min(100, curScore.div(target).toNumber() * 100)) : 0;
        const maxRolls = getMaxRollsPerRound(state);
        const left = state.anteRollsLeft ?? maxRolls;
        const pips = '●'.repeat(left) + '○'.repeat(Math.max(0, maxRolls - left));
        const blindName = state.anteRound === 1 ? 'Small Blind' : state.anteRound === 2 ? 'Big Blind' : (bossDef ? `BOSS: ${bossDef.name}` : 'Boss Blind');
        anteInfo.innerHTML = `
          <span class="reinc-badge">R${state.reincarnations} · ANTE ${state.ante || 0} · ${blindName}</span>
          <span class="reinc-pips" title="rolls left">${pips}</span>
          <span><strong class="reinc-text">${formatNum(curScore)}</strong> <span class="dim">/ ${formatNum(target)}</span></span>
        `;
        const fill = document.getElementById('ante-score-fill');
        if (fill) fill.style.width = `${pct}%`;
        anteTriggers.textContent = bossDef && phase === 'playing' ? `[${bossDef.name}: ${bossDef.desc}] ${lastTriggerMsg}` : lastTriggerMsg;

        if (shopPhaseBox) shopPhaseBox.classList.toggle('hidden', phase !== 'shop');
        if (bossPickBox && bossChoicesEl) {
          bossPickBox.classList.toggle('hidden', phase !== 'boss_pick');
          if (phase === 'boss_pick') {
            bossChoicesEl.innerHTML = '';
            for (const bid of (state.bossChoices || [])) {
              const b = BOSS_BLINDS.find((x) => x.id === bid);
              if (!b) continue;
              const btn = document.createElement('button');
              btn.className = 'btn reinc-btn';
              btn.innerHTML = `<strong>${b.name}</strong> <span class="dim">(${b.desc} · +${b.bonusSoul} Soul)</span>`;
              btn.addEventListener('click', () => {
                if (pickBossBlind(state, b.id)) {
                  lastTriggerMsg = `Boss Blind started: ${b.name}!`;
                  saveState(state);
                  ctx.renderAll();
                }
              });
              bossChoicesEl.appendChild(btn);
            }
          }
        }

        if (runOverBox && runOverStats) {
          const go = state.runGameOver;
          runOverBox.classList.toggle('hidden', !go);
          if (go) {
            runOverStats.innerHTML = `
              <div><strong>RUN OVER</strong> — Ante Reached: <strong>${go.ante}</strong> (Round ${go.round}/3) | Rounds Cleared: <strong>${go.roundsCleared}</strong></div>
              <div>Best Roll: <strong>${formatNum(go.bestRoll)}</strong> | Phantasm Earned: <strong class="reinc-text">+${formatNum(go.phantasmGained)} PH</strong></div>
            `;
          }
        }
      }
    }

    if (!reinc) return;

    const owned = state.ownedJokers || [];
    jokersCount.textContent = `${owned.length}/${MAX_JOKERS}`;

    // Owned Jokers
    if (ownedJokersList) {
      ownedJokersList.innerHTML = '';
      if (owned.length === 0) {
        ownedJokersList.innerHTML = '<div class="dim">no jokers equipped yet. buy one from the shop below!</div>';
      } else {
        for (const id of owned) {
          const j = REINCARNATION_JOKERS.find((x) => x.id === id);
          if (!j) continue;
          const card = document.createElement('div');
          card.className = 'joker-card joker-owned';
          card.innerHTML = `
            <div class="joker-card-top">
              <span class="joker-name reinc-text">${j.emoji} ${j.name}</span>
              <span class="joker-cost">EQUIPPED</span>
            </div>
            <div class="joker-desc">${j.desc}</div>
            <div class="joker-card-foot">
              <button class="buy-btn">sell (+${Math.floor(j.cost * 0.5)})</button>
            </div>
          `;
          card.querySelector('.buy-btn').addEventListener('click', () => {
            if (sellJoker(state, j.id)) {
              saveState(state);
              ctx.renderAll();
            }
          });
          ownedJokersList.appendChild(card);
        }
      }
    }

    // Rotating Joker Shop (only open between blinds!)
    const shopOpen = state.runPhase === 'shop';
    if (jokerShopWrap) jokerShopWrap.classList.toggle('hidden', !shopOpen);
    if (shopOpen) {
      if (!Array.isArray(state.jokerShop) || state.jokerShop.length === 0) {
        rollJokerShop(state);
      }
      if (rerollShopBtn) {
        rerollShopBtn.disabled = D(state.soulPoints || 0).lt(3);
      }
      jokersShopList.innerHTML = '';
      for (const id of state.jokerShop) {
        const j = REINCARNATION_JOKERS.find((x) => x.id === id);
        if (!j) continue;
        const canBuy = owned.length < MAX_JOKERS && D(state.soulPoints || 0).gte(j.cost);
        const card = document.createElement('div');
        card.className = 'joker-card';
        card.innerHTML = `
          <div class="joker-card-top">
            <span class="joker-name reinc-text">${j.emoji} ${j.name}</span>
            <span class="joker-cost">${j.cost} Soul</span>
          </div>
          <div class="joker-desc">${j.desc}</div>
          <div class="joker-card-foot">
            <button class="buy-btn reinc-btn" ${canBuy ? '' : 'disabled'}>acquire</button>
          </div>
        `;
        card.querySelector('.buy-btn').addEventListener('click', () => {
          if (buyJoker(state, j.id)) {
            saveState(state);
            ctx.renderAll();
          }
        });
        jokersShopList.appendChild(card);
      }
    }

    // Phantasm Meta-Upgrades
    if (phantasmList) {
      phantasmList.innerHTML = '';
      for (const upg of PHANTASM_UPGRADES) {
        const level = state.phantasmUpgrades?.[upg.id] || 0;
        const isMax = level >= upg.maxLevel;
        const cost = getPhantasmUpgradeCost(upg.id, level);
        const canAfford = !isMax && D(state.phantasm || 0).gte(cost);
        const row = document.createElement('div');
        row.className = 'fw-upg-card';
        row.innerHTML = `
          <div class="fw-upg-info">
            <span class="fw-upg-title reinc-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
            <span class="fw-upg-desc">${upg.desc}</span>
          </div>
          <div class="fw-upg-right">
            <span class="cost-label reinc-text">${isMax ? 'maxed' : `${formatNum(cost)} PH`}</span>
            <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
          </div>
        `;
        row.querySelector('.buy-btn').addEventListener('click', () => {
          if (D(state.phantasm || 0).lt(cost) || isMax) return;
          state.phantasm = D(state.phantasm).sub(cost);
          state.phantasmUpgrades[upg.id] = level + 1;
          saveState(state);
          ctx.renderAll();
        });
        phantasmList.appendChild(row);
      }
    }

    // Enchants
    enchantPicker.innerHTML = '';
    for (const key of Object.keys(SLOT_ENCHANTS)) {
      const e = SLOT_ENCHANTS[key];
      const btn = document.createElement('button');
      btn.className = `mut-pick-btn${selectedEnchant === key ? ' active-toggle' : ''}`;
      btn.style.color = e.color;
      btn.textContent = `${e.name} (${e.cost} Soul)`;
      btn.title = e.desc;
      btn.addEventListener('click', () => {
        selectedEnchant = key;
        render();
      });
      enchantPicker.appendChild(btn);
    }

    enchantSlots.innerHTML = '';
    const enchArr = state.slotEnchants || Array(MAX_LENGTH).fill(null);
    for (let i = 0; i < MAX_LENGTH; i++) {
      const cur = enchArr[i] ? SLOT_ENCHANTS[enchArr[i]] : null;
      const cell = document.createElement('button');
      cell.className = 'qry-block';
      cell.style.borderColor = cur ? cur.color : '#443c3c';
      cell.style.color = cur ? cur.color : '#939aa1';
      cell.innerHTML = `
        <span class="qry-hp">#${i + 1}</span>
        <span class="qry-glyph" style="font-size:0.75rem;">${cur ? cur.name : 'none'}</span>
      `;
      cell.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (enchantSlot(state, i, selectedEnchant)) {
          saveState(state);
          ctx.renderAll();
        }
      });
      enchantSlots.appendChild(cell);
    }
  }

  if (rerollShopBtn) {
    rerollShopBtn.addEventListener('click', () => {
      const state = ctx.getState();
      if (rerollJokerShop(state)) {
        saveState(state);
        ctx.renderAll();
      }
    });
  }

  if (nextRoundBtn) {
    nextRoundBtn.addEventListener('click', () => {
      const state = ctx.getState();
      if (leaveJokerShop(state)) {
        lastTriggerMsg = `Ante ${state.ante || 0} Round ${state.anteRound || 1} — roll to beat the target!`;
        saveState(state);
        ctx.renderAll();
      }
    });
  }

  if (newRunBtn) {
    newRunBtn.addEventListener('click', () => {
      const state = ctx.getState();
      startNewReincarnationRun(state);
      lastTriggerMsg = 'new run started at Ante 0! roll to score!';
      saveState(state);
      ctx.renderAll();
    });
  }

  if (reincarnateBtn) {
    reincarnateBtn.addEventListener('click', () => {
      const state = ctx.getState();
      if (!confirm('REINCARNATE? This removes ALL prior reset layers, unlocking new gameplay mechanics.')) return;
      if (performReincarnation(state, false)) {
        lastTriggerMsg = 'Reincarnation 1 begun at Ante 0! You start with 15 Soul Points.';
        saveState(state);
        ctx.renderAll();
      }
    });
  }

  return { render, setLastRollReport };
}
