import { D } from '../bignum.js';
import {
  NUMERATOR_UPGRADES,
  claimNumeratorNumber,
  dealNumeratorHand,
  evaluateNumeratorRoll,
  getEpBoost,
  getEpSpBoost,
  getNumeratorStepBudget,
  getNumeratorUpgradeCost,
  rollNumeratorCandidate
} from '../engine.js';
import { formatMult, formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initNumerator(ctx) {
  let currentVal = null;
  let opsUsed = 0;
  let hand = [];

  const el = {
    epDisplay: document.getElementById('num-ep-display'),
    boostDisplay: document.getElementById('num-boost-display'),
    bestDisplay: document.getElementById('num-best-display'),
    stepsDisplay: document.getElementById('num-steps-display'),
    numberView: document.getElementById('num-number-view'),
    handContainer: document.getElementById('num-op-hand'),
    rollBtn: document.getElementById('num-roll-btn'),
    claimBtn: document.getElementById('num-claim-btn'),
    matchesList: document.getElementById('num-matches-list'),
    upgradesList: document.getElementById('num-upgrades-list')
  };

  function startRun() {
    const state = ctx.getState();
    currentVal = rollNumeratorCandidate();
    opsUsed = 0;
    hand = dealNumeratorHand(state);
    render();
  }

  function render() {
    const state = ctx.getState();
    const maxSteps = getNumeratorStepBudget(state);
    const stepsLeft = Math.max(0, maxSteps - opsUsed);

    el.epDisplay.textContent = formatNum(state.essencePoints || 0);
    const spTag = (state.numeratorUpgrades?.spSynergy || 0) > 0 ? ` | SP ×${formatMult(getEpSpBoost(state))}` : '';
    el.boostDisplay.textContent = `TP & TS ×${formatMult(getEpBoost(state))}${spTag}`;
    el.bestDisplay.textContent = state.numeratorBestNum !== null
      ? `best: ${state.numeratorBestNum.toLocaleString()} (+${formatNum(state.numeratorBestEp)} EP)`
      : 'best: --';
    el.stepsDisplay.textContent = `ops left: ${stepsLeft}/${maxSteps} (chain: ${opsUsed})`;

    el.handContainer.innerHTML = '';
    if (currentVal === null) {
      el.numberView.textContent = '-------';
      el.claimBtn.disabled = true;
      el.claimBtn.textContent = 'cash out (+0 EP)';
      el.handContainer.innerHTML = '<div class="dim">hit "new seed" to roll a starting number and get dealt a hand of math ops.</div>';
      el.matchesList.innerHTML = '<div class="dim">live RNGdle badge preview shows up here.</div>';
    } else {
      el.numberView.textContent = currentVal.toLocaleString();
      const preview = evaluateNumeratorRoll(currentVal, state, opsUsed);
      el.claimBtn.disabled = false;
      el.claimBtn.textContent = `cash out (+${formatNum(preview.totalEp)} EP)`;

      if (stepsLeft > 0) {
        for (const op of hand) {
          const nextVal = op.apply(currentVal);
          const btn = document.createElement('button');
          btn.className = 'btn';
          btn.innerHTML = `<strong>${op.label}</strong> <span class="dim">→ ${nextVal.toLocaleString()}</span>`;
          btn.addEventListener('click', () => {
            currentVal = nextVal;
            opsUsed += 1;
            hand = dealNumeratorHand(state);
            render();
          });
          el.handContainer.appendChild(btn);
        }
      } else {
        el.handContainer.innerHTML = '<div class="dim">out of ops — cash out your number!</div>';
      }

      el.matchesList.innerHTML = '';
      if (preview.matches.length === 0) {
        el.matchesList.innerHTML = '<div class="dim">nothing matched yet. try another op.</div>';
      } else {
        for (const m of preview.matches) {
          const row = document.createElement('div');
          row.className = `match-row num-rarity-${m.rarity}`;
          row.innerHTML = `<span>${m.name} <span class="dim">[${m.rarity.toUpperCase()}]</span></span><span>+${formatNum(m.ep)} EP</span>`;
          el.matchesList.appendChild(row);
        }
      }
    }

    el.upgradesList.innerHTML = '';
    for (const upg of NUMERATOR_UPGRADES) {
      const level = state.numeratorUpgrades?.[upg.id] || 0;
      const isMax = level >= upg.maxLevel;
      const cost = getNumeratorUpgradeCost(upg.id, level);
      const canAfford = !isMax && D(state.essencePoints || 0).gte(cost);

      const card = document.createElement('div');
      card.className = 'fw-upg-card';
      card.innerHTML = `
        <div class="fw-upg-info">
          <span class="fw-upg-title tp-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
          <span class="fw-upg-desc">${upg.desc}</span>
        </div>
        <div class="fw-upg-right">
          <span class="cost-label tp-text">${isMax ? 'maxed' : `${formatNum(cost)} EP`}</span>
          <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
        </div>
      `;
      card.querySelector('.buy-btn').addEventListener('click', () => {
        if (D(state.essencePoints || 0).lt(cost) || isMax) return;
        state.essencePoints = D(state.essencePoints).sub(cost);
        state.numeratorUpgrades[upg.id] = level + 1;
        saveState(state);
        render();
      });
      el.upgradesList.appendChild(card);
    }
  }

  document.querySelectorAll('.num-subtab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.num-subtab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const t = btn.dataset.numTab;
      document.getElementById('num-tab-workbench').classList.toggle('hidden', t !== 'workbench');
      document.getElementById('num-tab-shop').classList.toggle('hidden', t !== 'shop');
    });
  });

  el.rollBtn.addEventListener('click', startRun);

  el.claimBtn.addEventListener('click', () => {
    if (currentVal === null) return;
    const state = ctx.getState();
    claimNumeratorNumber(currentVal, opsUsed, state);
    currentVal = null;
    opsUsed = 0;
    hand = [];
    saveState(state);
    render();
  });

  return { render };
}
