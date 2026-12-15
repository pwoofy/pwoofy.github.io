import { D } from '../bignum.js';
import { CRYSTALLIZE_PRISMITE_REQ, CRYSTALLIZE_UPGRADES, CRYSTAL_SPECIES } from '../data.js';
import {
  buyMaxCrystallizeUpgrades,
  getCrystallizeUpgradeCost,
  getFacetCombatStats,
  getGardenBoosts,
  getGemEffectivePower,
  getGemPolishCost,
  getPendingCP,
  harvestOrClearPlot,
  isFacetForgeUnlocked,
  performCrystallize,
  plantCrystal,
  polishGem,
  salvageGem,
  toggleEquipGem,
  transmuteStringToGem
} from '../engine.js';
import { formatMult, formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initCrystallize(ctx) {
  let selectedSeed = 'quartz';

  const pendingCp = document.getElementById('pending-cp');
  const cpReqStatus = document.getElementById('cp-req-status');
  const crystallizeBtn = document.getElementById('crystallize-btn');
  const buyMaxBtn = document.getElementById('buy-max-cp-btn');
  const upgradesList = document.getElementById('crystallize-upgrades-list');

  const seedBar = document.getElementById('grd-seed-bar');
  const boostBar = document.getElementById('grd-boost-bar');
  const gridEl = document.getElementById('grd-grid');
  const forgeTabBtn = document.getElementById('grd-forge-tab-btn');
  const forgePicker = document.getElementById('grd-forge-picker');
  const forgeGemsList = document.getElementById('grd-forge-gems');

  function refresh() {
    const state = ctx.getState();
    const pending = getPendingCP(state);
    pendingCp.textContent = `${formatNum(pending)} CS`;
    cpReqStatus.textContent = `(requires ${formatNum(CRYSTALLIZE_PRISMITE_REQ)}+ Prismite — current: ${formatNum(state.ores?.prismite || 0)})`;
    crystallizeBtn.disabled = pending.lte(0);
  }

  function renderGarden() {
    const state = ctx.getState();
    const unlocked = state.unlockedCrystals || ['quartz', 'amethyst'];
    if (!unlocked.includes(selectedSeed)) selectedSeed = unlocked[0];

    seedBar.innerHTML = '';
    for (const spec of CRYSTAL_SPECIES) {
      const isUnlocked = unlocked.includes(spec.id);
      const isSel = selectedSeed === spec.id;
      const btn = document.createElement('button');
      btn.className = `mut-pick-btn${isSel ? ' active-toggle' : ''}`;
      btn.disabled = !isUnlocked;
      btn.style.color = isUnlocked ? spec.color : '#665b5b';
      if (isSel && isUnlocked) {
        btn.style.borderColor = spec.color;
        btn.style.background = '#2b2525';
      }
      btn.textContent = isUnlocked ? `${isSel ? '▸ ' : ''}${spec.name} (${spec.growSec}s)` : `??? (${spec.parents ? spec.parents.join(' + ') : ''})`;
      btn.title = spec.desc;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!isUnlocked) return;
        selectedSeed = spec.id;
        renderGarden();
      });
      seedBar.appendChild(btn);
    }

    const b = getGardenBoosts(state);
    boostBar.innerHTML = `
      <span>Pts/Pick: <strong class="cp-text">×${formatMult(b.ptsPickMult)}</strong></span>
      <span>Ore/SC: <strong class="cp-text">×${formatMult(b.oreScMult)}</strong></span>
      <span>TP/SP: <strong class="cp-text">×${formatMult(b.tpSpMult)}</strong></span>
      <span>DT/EP: <strong class="cp-text">×${formatMult(b.dtEpMult)}</strong></span>
      <span>Exp: <strong class="cp-text">+${b.globalExpAdd.toFixed(2)}</strong></span>
      <span>CS: <strong class="cp-text">×${formatMult(b.prismCpMult)}</strong></span>
    `;

    gridEl.innerHTML = '';
    const plots = Array.isArray(state.gardenPlots) && state.gardenPlots.length === 25
      ? state.gardenPlots
      : Array(25).fill(null);

    function getMergeCandidate(idx) {
      const r = Math.floor(idx / 5);
      const c = idx % 5;
      const matureNeighbors = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= 5 || nc < 0 || nc >= 5) continue;
          const p = plots[nr * 5 + nc];
          if (!p) continue;
          const sp = CRYSTAL_SPECIES.find((s) => s.id === p.id);
          if (sp && p.age >= sp.growSec) matureNeighbors.push(p.id);
        }
      }
      if (matureNeighbors.length < 2) return null;
      for (const spec of CRYSTAL_SPECIES) {
        if (!spec.parents) continue;
        if (matureNeighbors.includes(spec.parents[0]) && matureNeighbors.includes(spec.parents[1])) {
          return spec;
        }
      }
      return null;
    }

    for (let i = 0; i < 25; i++) {
      const plot = plots[i];
      const cell = document.createElement('button');
      cell.className = 'qry-block';
      if (!plot) {
        const mergeSpec = getMergeCandidate(i);
        if (mergeSpec) {
          cell.style.borderColor = mergeSpec.color;
          cell.style.borderStyle = 'dashed';
          cell.style.color = mergeSpec.color;
          cell.innerHTML = `<span class="qry-glyph">✦</span><span class="qry-hp" style="color:${mergeSpec.color};">${mergeSpec.name}</span>`;
        } else {
          cell.innerHTML = '<span class="dim">+</span>';
        }
        cell.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (plantCrystal(state, i, selectedSeed)) {
            saveState(state);
            renderGarden();
          }
        });
      } else {
        const spec = CRYSTAL_SPECIES.find((s) => s.id === plot.id);
        const pct = spec ? Math.min(100, (plot.age / spec.growSec) * 100) : 100;
        const mature = pct >= 100;
        cell.style.borderColor = spec ? spec.color : '#00ffd5';
        cell.style.color = spec ? spec.color : '#00ffd5';
        cell.innerHTML = `
          <span class="qry-glyph">${mature ? '◆' : '◇'}</span>
          <span class="qry-hp">${mature ? 'mature' : `${Math.floor(pct)}%`}</span>
          <span class="qry-hp-bar"><span class="qry-hp-fill" style="width:${pct}%;background:${spec ? spec.color : '#00ffd5'};"></span></span>
        `;
        cell.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          harvestOrClearPlot(state, i);
          saveState(state);
          ctx.renderHeader();
          renderGarden();
        });
      }
      gridEl.appendChild(cell);
    }

    const forgeOpen = isFacetForgeUnlocked(state);
    if (forgeTabBtn) forgeTabBtn.classList.toggle('hidden', !forgeOpen);
    if (forgeOpen && forgePicker && forgeGemsList) {
      forgePicker.innerHTML = '';
      const recent = state.history.slice(0, 8);
      if (recent.length === 0) {
        forgePicker.innerHTML = '<span class="dim">roll some strings to transmute into Cut Gems.</span>';
      } else {
        for (const h of recent) {
          const btn = document.createElement('button');
          btn.className = 'mut-pick-btn';
          btn.textContent = h.str;
          btn.addEventListener('click', () => {
            if (transmuteStringToGem(h.str, state)) {
              saveState(state);
              renderGarden();
            }
          });
          forgePicker.appendChild(btn);
        }
      }

      forgeGemsList.innerHTML = '';
      const gems = state.facetGems || [];
      if (gems.length === 0) {
        forgeGemsList.innerHTML = '<div class="dim">no Cut Gems forged yet (max 12 stored, 3 equipped).</div>';
      } else {
        for (const g of gems) {
          const effP = getGemEffectivePower(g);
          const polCost = getGemPolishCost(g);
          const isMaxPol = (g.polish || 0) >= 10;
          const canPol = !isMaxPol && D(state.crystalPoints || 0).gte(polCost);
          const card = document.createElement('div');
          card.className = `fw-upg-card${g.equipped ? ' active-trial' : ''}`;
          card.innerHTML = `
            <div class="fw-upg-info">
              <span class="fw-upg-title rarity-${g.rarity}">${g.str} [${g.rarity.toUpperCase()}] <span class="dim">+${g.polish || 0}</span></span>
              <span class="fw-upg-desc">pwr ${effP} (Grasslands: ${effP * 12} ATK / ${effP * 5} DEF)</span>
            </div>
            <div class="fw-upg-right" style="flex-direction:row;gap:4px;flex-wrap:wrap;justify-content:flex-end;">
              <button class="buy-btn" data-pol="1" ${canPol ? '' : 'disabled'}>${isMaxPol ? 'max' : `polish (${formatNum(polCost)} CS)`}</button>
              <button class="buy-btn" data-eq="1">${g.equipped ? 'unequip' : 'equip'}</button>
              <button class="mini-btn" data-salv="1">salvage</button>
            </div>
          `;
          card.querySelector('[data-pol]').addEventListener('click', () => {
            if (polishGem(state, g.id)) {
              saveState(state);
              ctx.renderHeader();
              renderGarden();
            }
          });
          card.querySelector('[data-eq]').addEventListener('click', () => {
            if (toggleEquipGem(state, g.id)) {
              saveState(state);
              renderGarden();
            }
          });
          card.querySelector('[data-salv]').addEventListener('click', () => {
            salvageGem(state, g.id);
            saveState(state);
            ctx.renderHeader();
            renderGarden();
          });
          forgeGemsList.appendChild(card);
        }
      }
    }
  }

  function render() {
    const state = ctx.getState();
    refresh();
    if ((state.totalCrystallizations || 0) > 0) renderGarden();

    upgradesList.innerHTML = '';
    if ((state.totalCrystallizations || 0) <= 0) {
      upgradesList.innerHTML = '<div class="dim">complete your first Crystallization (100+ Prismite from Quarry Depth 50+) to unlock the Crystal Garden.</div>';
      return;
    }

    for (const upg of CRYSTALLIZE_UPGRADES) {
      const level = state.crystallizeUpgrades?.[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getCrystallizeUpgradeCost(upg.id, level);
      const canAfford = !isMax && D(state.crystalPoints || 0).gte(cost);

      const row = document.createElement('div');
      row.className = 'list-row';
      row.innerHTML = `
        <div class="list-row-info">
          <span class="list-row-title cp-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="list-row-sub">${upg.desc}</span>
        </div>
        <div class="list-row-right">
          <span class="cost-label cp-text">${isMax ? 'maxed' : `${formatNum(cost)} CS`}</span>
          <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;
      row.querySelector('.buy-btn').addEventListener('click', () => {
        if (D(state.crystalPoints || 0).lt(cost) || isMax) return;
        state.crystalPoints = D(state.crystalPoints).sub(cost);
        state.crystallizeUpgrades[upg.id] = level + 1;
        saveState(state);
        ctx.renderAll();
      });
      upgradesList.appendChild(row);
    }
  }

  crystallizeBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const pending = getPendingCP(state);
    if (pending.lte(0)) return;
    if (!confirm(`Crystallize for +${formatNum(pending)} CS? This resets Ignition, Quarry, and all lower layers.`)) return;
    if (performCrystallize(state)) {
      ctx.resetStageDisplay('Crystallization complete. The Crystal Garden blooms.');
      saveState(state);
      ctx.renderAll();
    }
  });

  if (buyMaxBtn) {
    buyMaxBtn.addEventListener('click', () => {
      const state = ctx.getState();
      if (buyMaxCrystallizeUpgrades(state)) {
        saveState(state);
        ctx.renderAll();
      }
    });
  }

  document.querySelectorAll('.grd-subtab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.grd-subtab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const t = btn.dataset.grdTab;
      document.getElementById('grd-tab-plots').classList.toggle('hidden', t !== 'plots');
      document.getElementById('grd-tab-forge').classList.toggle('hidden', t !== 'forge');
    });
  });

  return { render, refresh, renderGarden };
}
