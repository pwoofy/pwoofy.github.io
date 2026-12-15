import { D } from '../bignum.js';
import { IGNITION_SP_REQ, IGNITION_UPGRADES, QUARRY_ORES, QUARRY_UPGRADES } from '../data.js';
import {
  buyMaxIgnitionUpgrades,
  generateQuarryShaft,
  getAutoDrillIntervalMs,
  getIgnitionUpgradeCost,
  getPendingSC,
  getPickaxePower,
  getPlasmaDtEpMult,
  getPlasmaGlobalExp,
  getPlasmaPointMult,
  getPlasmaTpSpMult,
  getQuarryUpgradeCost,
  mineQuarryBlock,
  performIgnition,
  regenQuarryBlocks
} from '../engine.js';
import { formatMult, formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initFusion(ctx) {
  let shaft = null;
  let lastDrillTime = 0;

  const pendingSc = document.getElementById('pending-sc');
  const scReqStatus = document.getElementById('sc-req-status');
  const ignitionBtn = document.getElementById('ignition-btn');
  const buyMaxBtn = document.getElementById('buy-max-sc-btn');
  const upgradesList = document.getElementById('ignition-upgrades-list');

  const depthLabel = document.getElementById('qry-depth-label');
  const prevDepthBtn = document.getElementById('qry-prev-depth');
  const nextDepthBtn = document.getElementById('qry-next-depth');
  const depthJumpInput = document.getElementById('qry-depth-jump');
  const depthJumpBtn = document.getElementById('qry-depth-jump-btn');
  const pickLabel = document.getElementById('qry-pick-label');
  const newShaftBtn = document.getElementById('qry-new-shaft-btn');
  const regenBtn = document.getElementById('qry-regen-btn');
  const autoDrillBtn = document.getElementById('qry-auto-btn');
  const oreBar = document.getElementById('qry-ore-bar');
  const gridEl = document.getElementById('qry-grid');
  const quarryShopList = document.getElementById('qry-shop-list');

  function ensureShaft(state) {
    if (!shaft) shaft = generateQuarryShaft(state);
    return shaft;
  }

  function refresh() {
    const state = ctx.getState();
    const pending = getPendingSC(state);
    pendingSc.textContent = `${formatNum(pending)} SC`;
    scReqStatus.textContent = `(requires ${formatNum(IGNITION_SP_REQ)}+ SP — current: ${formatNum(state.singularityPoints || 0)} SP)`;
    ignitionBtn.disabled = pending.lte(0);
  }

  function renderGrid(state) {
    const cur = ensureShaft(state);
    gridEl.innerHTML = '';
    cur.blocks.forEach((b, idx) => {
      const btn = document.createElement('button');
      btn.className = `qry-block${b.broken ? ' qry-broken' : ''}`;
      if (!b.broken) {
        const pct = Math.max(0, Math.min(100, b.hp.div(b.maxHp).toNumber() * 100));
        const glyph = pct > 75 ? '█' : pct > 45 ? '▓' : pct > 20 ? '▒' : '░';
        btn.style.borderColor = b.color;
        btn.style.color = b.color;
        btn.innerHTML = `
          <span class="qry-glyph">${glyph}</span>
          <span class="qry-hp">${formatNum(b.hp)}</span>
          <span class="qry-hp-bar"><span class="qry-hp-fill" style="width:${pct}%;background:${b.color};"></span></span>
        `;
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          const res = mineQuarryBlock(cur, idx, state);
          if (!res) return;
          if (res.allCleared) {
            shaft = generateQuarryShaft(state);
          }
          saveState(state);
          render();
        });
      } else {
        btn.disabled = true;
        btn.innerHTML = '<span class="dim">·</span>';
      }
      gridEl.appendChild(btn);
    });
  }

  function updateInPlace() {
    const state = ctx.getState();
    if ((state.totalIgnitions || 0) <= 0) return;

    const depth = state.quarryDepth || 1;
    const maxDepth = Math.max(depth, state.quarryMaxDepth || 1);
    depthLabel.textContent = `depth ${depth} / ${maxDepth}`;
    prevDepthBtn.disabled = depth <= 1;
    nextDepthBtn.disabled = depth >= maxDepth;
    pickLabel.textContent = `pickaxe power: ${formatNum(getPickaxePower(state))}`;

    const drillLvl = state.quarryUpgrades?.autoDrill || 0;
    autoDrillBtn.classList.toggle('hidden', drillLvl <= 0);
    if (drillLvl > 0) {
      autoDrillBtn.textContent = `auto-drill: ${state.quarryAutoEnabled ? 'on' : 'off'}`;
      autoDrillBtn.classList.toggle('active-toggle', Boolean(state.quarryAutoEnabled));
    }

    if (regenBtn) {
      regenBtn.textContent = `auto-regen: ${state.quarryAutoRegen !== false ? 'on' : 'off'}`;
      regenBtn.classList.toggle('active-toggle', state.quarryAutoRegen !== false);
    }

    const ores = state.ores || {};
    oreBar.innerHTML = QUARRY_ORES
      .filter((o) => !o.minDepth || maxDepth >= o.minDepth || D(ores[o.id] || 0).gt(0))
      .map((o) => {
        let tag = '';
        if (o.id === 'cobalt') tag = ` (Pts ×${formatMult(getPlasmaPointMult(state))})`;
        if (o.id === 'crimsonite') tag = ` (TP/SP ×${formatMult(getPlasmaTpSpMult(state))})`;
        if (o.id === 'aether') tag = ` (DT/EP ×${formatMult(getPlasmaDtEpMult(state))})`;
        if (o.id === 'solarium') tag = ` (Exp ^${getPlasmaGlobalExp(state).toFixed(3)})`;
        if (o.id === 'prismite') tag = ' (Crystallize)';
        return `<span><strong style="color:${o.color};">${o.name}: ${formatNum(ores[o.id] || 0)}</strong><span class="dim">${tag}</span></span>`;
      }).join('');
  }

  function render() {
    const state = ctx.getState();
    refresh();
    updateInPlace();
    if ((state.totalIgnitions || 0) > 0) {
      renderGrid(state);
    }

    quarryShopList.innerHTML = '';
    for (const upg of QUARRY_UPGRADES) {
      const level = state.quarryUpgrades?.[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getQuarryUpgradeCost(upg.id, level);
      const oreDef = QUARRY_ORES.find((o) => o.id === upg.ore);
      const canAfford = !isMax && D(state.ores?.[upg.ore] || 0).gte(cost);

      const card = document.createElement('div');
      card.className = 'fw-upg-card';
      card.innerHTML = `
        <div class="fw-upg-info">
          <span class="fw-upg-title" style="color:${oreDef.color};">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="fw-upg-desc">${upg.desc}</span>
        </div>
        <div class="fw-upg-right">
          <span class="cost-label" style="color:${oreDef.color};">${isMax ? 'maxed' : `${formatNum(cost)} ${oreDef.name}`}</span>
          <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;
      card.querySelector('.buy-btn').addEventListener('click', () => {
        if (D(state.ores?.[upg.ore] || 0).lt(cost) || isMax) return;
        state.ores[upg.ore] = D(state.ores[upg.ore]).sub(cost);
        state.quarryUpgrades[upg.id] = level + 1;
        saveState(state);
        render();
      });
      quarryShopList.appendChild(card);
    }

    upgradesList.innerHTML = '';
    if ((state.totalIgnitions || 0) <= 0) {
      upgradesList.innerHTML = '<div class="dim">complete your first Ignition to unlock The Quarry and Ignition upgrades.</div>';
      return;
    }

    for (const upg of IGNITION_UPGRADES) {
      const level = state.ignitionUpgrades?.[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getIgnitionUpgradeCost(upg.id, level);
      const canAfford = !isMax && D(state.stellarCores || 0).gte(cost);

      const card = document.createElement('div');
      card.className = 'list-row';
      card.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title sc-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="list-row-sub">${upg.desc}</span>
        </div>
        <div class="list-row-right">
          <span class="cost-label sc-text">${isMax ? 'maxed' : `${formatNum(cost)} SC`}</span>
          <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;
      card.querySelector('.buy-btn').addEventListener('click', () => {
        if (D(state.stellarCores || 0).lt(cost) || isMax) return;
        state.stellarCores = D(state.stellarCores).sub(cost);
        state.ignitionUpgrades[upg.id] = level + 1;
        saveState(state);
        ctx.renderAll();
      });
      upgradesList.appendChild(card);
    }
  }

  function tick(now) {
    const state = ctx.getState();
    if ((state.totalIgnitions || 0) <= 0) return;
    const cur = ensureShaft(state);
    let dirty = state.quarryAutoRegen !== false ? regenQuarryBlocks(cur, state, now) : false;

    if (state.quarryAutoEnabled) {
      const interval = getAutoDrillIntervalMs(state);
      if (interval > 0 && now - lastDrillTime >= interval) {
        lastDrillTime = now;
        const intact = [];
        cur.blocks.forEach((b, i) => { if (!b.broken) intact.push(i); });
        if (intact.length > 0) {
          const targetIdx = intact[Math.floor(Math.random() * intact.length)];
          const res = mineQuarryBlock(cur, targetIdx, state);
          if (res && res.allCleared) {
            shaft = generateQuarryShaft(state);
          }
          dirty = true;
        }
      }
    }

    if (dirty) render();
  }

  prevDepthBtn.addEventListener('click', () => {
    const state = ctx.getState();
    if ((state.quarryDepth || 1) <= 1) return;
    state.quarryDepth -= 1;
    shaft = generateQuarryShaft(state);
    saveState(state);
    render();
  });

  nextDepthBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const maxDepth = Math.max(state.quarryDepth || 1, state.quarryMaxDepth || 1);
    if ((state.quarryDepth || 1) >= maxDepth) return;
    state.quarryDepth += 1;
    shaft = generateQuarryShaft(state);
    saveState(state);
    render();
  });

  if (depthJumpBtn && depthJumpInput) {
    const doJump = () => {
      const state = ctx.getState();
      const target = Math.floor(Number(depthJumpInput.value));
      if (!Number.isFinite(target) || target < 1) return;
      const maxDepth = Math.max(state.quarryDepth || 1, state.quarryMaxDepth || 1);
      state.quarryDepth = Math.max(1, Math.min(maxDepth, target));
      depthJumpInput.value = '';
      shaft = generateQuarryShaft(state);
      saveState(state);
      render();
    };
    depthJumpBtn.addEventListener('click', doJump);
    depthJumpInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') doJump();
    });
  }

  newShaftBtn.addEventListener('click', () => {
    const state = ctx.getState();
    shaft = generateQuarryShaft(state);
    render();
  });

  autoDrillBtn.addEventListener('click', () => {
    const state = ctx.getState();
    state.quarryAutoEnabled = !state.quarryAutoEnabled;
    saveState(state);
    updateInPlace();
  });

  if (regenBtn) {
    regenBtn.addEventListener('click', () => {
      const state = ctx.getState();
      state.quarryAutoRegen = state.quarryAutoRegen === false;
      saveState(state);
      updateInPlace();
    });
  }

  ignitionBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const pending = getPendingSC(state);
    if (pending.lte(0)) return;
    if (!confirm(`Ignite for +${formatNum(pending)} SC? This resets Singularity and all lower layers.`)) return;
    if (performIgnition(state)) {
      shaft = generateQuarryShaft(state);
      ctx.resetStageDisplay('Ignition complete. The Quarry is open.');
      saveState(state);
      ctx.renderAll();
    }
  });

  if (buyMaxBtn) {
    buyMaxBtn.addEventListener('click', () => {
      const state = ctx.getState();
      if (buyMaxIgnitionUpgrades(state)) {
        saveState(state);
        ctx.renderAll();
      }
    });
  }

  return { render, refresh, updateInPlace, tick };
}
