import { D } from '../bignum.js';
import { DEFEAT_HIM_COST, MATRIX_UPGRADES } from '../data.js';
import {
  autoBuySecretMatrixUpgrades,
  carveMatrixPath,
  cashOutMatrixBoard,
  evaluateCarvedSubstring,
  generateMatrixBoard,
  getMatrixBoardReward,
  getMatrixFluxMult,
  getMatrixFoldBonus,
  getMatrixUpgradeCost,
  isMatrixAdjacent,
  rerollMatrixRemaining
} from '../engine.js';
import { formatMult, formatNum } from '../format.js';
import { saveState } from '../save.js';

export function initMatrix(ctx) {
  let board = null;
  let currentPath = [];
  let statusMsg = 'load a fresh 16-char board or pick a recent roll above.';

  const el = {
    mcDisplay: document.getElementById('mtx-mc-display'),
    odCount: document.getElementById('mtx-od-count'),
    boostDisplay: document.getElementById('mtx-boost-display'),
    freshBtn: document.getElementById('mtx-fresh-btn'),
    picker: document.getElementById('mtx-picker'),
    grid: document.getElementById('mtx-grid'),
    traceStr: document.getElementById('mtx-trace-str'),
    tracePreview: document.getElementById('mtx-trace-preview'),
    carveBtn: document.getElementById('mtx-carve-btn'),
    clearPathBtn: document.getElementById('mtx-clear-path-btn'),
    rerollBtn: document.getElementById('mtx-reroll-btn'),
    cashoutBtn: document.getElementById('mtx-cashout-btn'),
    status: document.getElementById('mtx-status'),
    carvedList: document.getElementById('mtx-carved-list'),
    upgradesList: document.getElementById('mtx-upgrades-list')
  };

  function loadBoard(sourceStr = null) {
    const state = ctx.getState();
    board = generateMatrixBoard(state, sourceStr);
    currentPath = [];
    statusMsg = sourceStr ? `loaded roll into 4×4 grid.` : 'loaded fresh raw 16-char grid.';
    render();
  }

  function handleTileClick(idx) {
    if (!board || board.cashedOut) return;
    const cell = board.cells[idx];
    if (cell.used) return;

    const lastIdx = currentPath.length > 0 ? currentPath[currentPath.length - 1] : -1;
    if (idx === lastIdx) {
      currentPath.pop();
      render();
      return;
    }
    if (currentPath.includes(idx)) return;

    const state = ctx.getState();
    const allowDiagonal = (state.matrixUpgrades?.diagonalTrace || 0) > 0;
    if (lastIdx === -1 || isMatrixAdjacent(lastIdx, idx, allowDiagonal, board)) {
      currentPath.push(idx);
      render();
    }
  }

  function render() {
    const state = ctx.getState();
    const allowDiagonal = (state.matrixUpgrades?.diagonalTrace || 0) > 0;

    el.mcDisplay.textContent = formatNum(state.matrixCores || 0);
    el.odCount.textContent = `${(state.matrixCarvedRules || []).length}`;
    el.boostDisplay.textContent = `Fold +${getMatrixFoldBonus(state).toFixed(3)} | Flux ×${formatMult(getMatrixFluxMult(state))}`;
    el.status.textContent = statusMsg;

    // Recent roll picker
    el.picker.innerHTML = '';
    const recent = state.history.slice(0, 8);
    if (recent.length === 0) {
      el.picker.innerHTML = '<span class="dim">no recent rolls (use fresh board).</span>';
    } else {
      for (const h of recent) {
        const btn = document.createElement('button');
        btn.className = 'mut-pick-btn';
        btn.textContent = h.str;
        btn.addEventListener('click', () => loadBoard(h.str));
        el.picker.appendChild(btn);
      }
    }

    // 4x4 Grid
    el.grid.innerHTML = '';
    const lastIdx = currentPath.length > 0 ? currentPath[currentPath.length - 1] : -1;
    for (let i = 0; i < 16; i++) {
      const tile = document.createElement('button');
      tile.className = 'mtx-tile';
      if (!board) {
        tile.textContent = '-';
        tile.disabled = true;
      } else {
        const cell = board.cells[i];
        const pathPos = currentPath.indexOf(i);
        const isSelected = pathPos !== -1;
        const isReachable =
          !board.cashedOut &&
          !cell.used &&
          !isSelected &&
          lastIdx !== -1 &&
          isMatrixAdjacent(lastIdx, i, allowDiagonal, board);

        if (cell.used) tile.classList.add('mtx-used');
        if (cell.wildcard && !cell.used) tile.classList.add('mtx-wild');
        if (isSelected) tile.classList.add('mtx-selected');
        if (isReachable) tile.classList.add('mtx-reachable');

        tile.disabled = board.cashedOut || cell.used;
        tile.innerHTML = `
          <span class="mtx-char">${cell.used ? '·' : cell.char}</span>
          ${cell.wildcard && !cell.used ? '<span class="mtx-wild-tag">*</span>' : ''}
          ${isSelected ? `<span class="mtx-step-tag">${pathPos + 1}</span>` : ''}
        `;
        tile.addEventListener('click', () => handleTileClick(i));
      }
      el.grid.appendChild(tile);
    }

    // Live trace preview
    const tracedStr = board ? currentPath.map((i) => board.cells[i].char).join('') : '';
    const wildCount = board ? currentPath.filter((i) => board.cells[i].wildcard).length : 0;
    el.traceStr.textContent = tracedStr || '----';

    if (tracedStr.length >= 4) {
      const preview = evaluateCarvedSubstring(tracedStr, state, wildCount);
      if (preview.matches.length > 0) {
        const names = preview.matches.slice(0, 4).map((m) => `<span class="rarity-${m.rarity}">${m.name}</span>`).join(', ');
        const more = preview.matches.length > 4 ? ` +${preview.matches.length - 4}` : '';
        el.tracePreview.innerHTML = `${names}${more} <span class="mtx-text">(+${formatNum(preview.score)} score)</span>`;
      } else {
        el.tracePreview.innerHTML = '<span class="dim">no unlocked rules matched (0 score).</span>';
      }
    } else {
      el.tracePreview.innerHTML = `<span class="dim">trace 4+ adjacent tiles (${tracedStr.length}/4)${allowDiagonal ? ' [diag on]' : ''}.</span>`;
    }

    // Buttons
    const reward = getMatrixBoardReward(board, state);
    el.carveBtn.disabled = !board || board.cashedOut || currentPath.length < 4;
    el.clearPathBtn.disabled = currentPath.length === 0;
    el.rerollBtn.disabled = !board || board.cashedOut || board.rerollsLeft <= 0 || reward.usedCount >= 16;
    el.rerollBtn.textContent = `reroll left (${board ? board.rerollsLeft : 0})`;
    el.cashoutBtn.disabled = !board || board.cashedOut || board.carved.length === 0;
    el.cashoutBtn.textContent = `cash out (+${formatNum(reward.mc)} MC${reward.fullClear ? ' ×3' : ''})`;

    // Carved list
    el.carvedList.innerHTML = '';
    if (!board || board.carved.length === 0) {
      el.carvedList.innerHTML = '<div class="dim">no substrings carved on this board yet.</div>';
    } else {
      for (const c of board.carved) {
        const row = document.createElement('div');
        row.className = 'history-item';
        const odNote = c.newOverdrives > 0 ? ` <span class="mtx-text">[+${c.newOverdrives} OD]</span>` : '';
        row.innerHTML = `<span><code>${c.str}</code> (${c.matches.length} rules)${odNote}</span><span class="mtx-text">+${formatNum(c.score)}</span>`;
        el.carvedList.appendChild(row);
      }
      if (reward.fullClear) {
        const bonusRow = document.createElement('div');
        bonusRow.className = 'history-item mtx-text';
        bonusRow.innerHTML = '<span>16/16 FULL BOARD CLEAR</span><span>×3.00 MC</span>';
        el.carvedList.appendChild(bonusRow);
      }
    }

    // Upgrades (Secret "Defeat Him." twist at 100,000+ MC)
    if (autoBuySecretMatrixUpgrades(state)) {
      saveState(state);
    }
    el.upgradesList.innerHTML = '';
    const defeatedBought = (state.matrixUpgrades?.defeatHim || 0) > 0;
    const secretUnlocked = defeatedBought || D(state.matrixCores || 0).gte(DEFEAT_HIM_COST);

    if (secretUnlocked) {
      const canAfford = !defeatedBought && D(state.matrixCores || 0).gte(DEFEAT_HIM_COST);
      const card = document.createElement('div');
      card.className = 'fw-upg-card defeat-him-card';
      card.style.gridColumn = '1 / -1';
      card.innerHTML = `
        <div class="fw-upg-info">
          <span class="fw-upg-title defeat-him-text">Defeat Him.</span>
          <span class="fw-upg-desc">${defeatedBought ? 'The barrier at Stage 1,001 is shattered. Finish it in the Firewall.' : 'Shatters the Stage 1,001 barrier. Face the Architect at the end of the Firewall.'}</span>
        </div>
        <div class="fw-upg-right">
          <span class="cost-label defeat-him-text">${defeatedBought ? 'SHATTERED' : `${formatNum(DEFEAT_HIM_COST)} MC`}</span>
          <button class="buy-btn defeat-him-btn" ${canAfford ? '' : 'disabled'}>${defeatedBought ? 'active' : 'unlock'}</button>
        </div>
      `;
      card.querySelector('.buy-btn').addEventListener('click', () => {
        if (defeatedBought || D(state.matrixCores || 0).lt(DEFEAT_HIM_COST)) return;
        state.matrixCores = D(state.matrixCores || 0).sub(DEFEAT_HIM_COST);
        state.matrixUpgrades.defeatHim = 1;
        saveState(state);
        ctx.renderAll();
      });
      el.upgradesList.appendChild(card);
    } else {
      for (const upg of MATRIX_UPGRADES) {
        const level = state.matrixUpgrades?.[upg.id] || 0;
        const isMax = level >= upg.maxLevel;
        const cost = getMatrixUpgradeCost(upg.id, level);
        const canAfford = !isMax && D(state.matrixCores || 0).gte(cost);

        const card = document.createElement('div');
        card.className = 'fw-upg-card';
        card.innerHTML = `
          <div class="fw-upg-info">
            <span class="fw-upg-title mtx-text">${upg.name} <span class="dim">(${level}/${upg.maxLevel})</span></span>
            <span class="fw-upg-desc">${upg.desc}</span>
          </div>
          <div class="fw-upg-right">
            <span class="cost-label mtx-text">${isMax ? 'maxed' : `${formatNum(cost)} MC`}</span>
            <button class="buy-btn" ${canAfford ? '' : 'disabled'}>${isMax ? 'max' : 'buy'}</button>
          </div>
        `;

        card.querySelector('.buy-btn').addEventListener('click', () => {
          if (D(state.matrixCores || 0).lt(cost) || isMax) return;
          state.matrixCores = D(state.matrixCores || 0).sub(cost);
          state.matrixUpgrades[upg.id] = level + 1;
          saveState(state);
          render();
          ctx.renderStats();
        });

        el.upgradesList.appendChild(card);
      }
    }
  }

  el.freshBtn.addEventListener('click', () => loadBoard(null));

  el.clearPathBtn.addEventListener('click', () => {
    currentPath = [];
    render();
  });

  el.carveBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const entry = carveMatrixPath(board, currentPath, state);
    if (!entry) return;
    currentPath = [];
    statusMsg = `carved "${entry.str}" -> ${entry.matches.length} rules (+${formatNum(entry.score)} score)${entry.newOverdrives > 0 ? `, +${entry.newOverdrives} Rule Overdrive!` : ''}`;
    saveState(state);
    render();
    ctx.renderStats();
  });

  el.rerollBtn.addEventListener('click', () => {
    if (!rerollMatrixRemaining(board)) return;
    currentPath = [];
    statusMsg = `rerolled remaining uncarved tiles (${board.rerollsLeft} left).`;
    render();
  });

  el.cashoutBtn.addEventListener('click', () => {
    const state = ctx.getState();
    const gained = cashOutMatrixBoard(board, state);
    currentPath = [];
    statusMsg = gained.gt(0)
      ? `cashed out board for +${formatNum(gained)} MC! load a new board to continue.`
      : 'board cashed out (0 MC).';
    saveState(state);
    render();
    ctx.renderStats();
  });

  return { render };
}
