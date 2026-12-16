import { D } from '../bignum.js';
import { CHARSET, MATRIX_UPGRADES, RARITY_RANK, RULES } from '../data.js';
import { getCosmicScaleMult, hasLoomThread } from './transcendence.js';

export function getMatrixUpgradeCost(upgradeId, level) {
  const upg = MATRIX_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getMatrixFoldBonus(state) {
  const mc = D(state.matrixCores || 0);
  if (mc.lte(0)) return 0;
  return Math.min(0.5, mc.add(1).log10() * 0.04);
}

export function getMatrixFluxMult(state) {
  const mc = D(state.matrixCores || 0);
  if (mc.lte(0)) return D(1);
  return mc.pow(0.5).mul(0.35).add(1);
}

export function getRuleOverdriveMult(ruleId, state) {
  if (state.matrixCarvedRules && state.matrixCarvedRules.includes(ruleId)) {
    return 2.5;
  }
  return 1;
}

export function getMatrixMcMult(state) {
  return D(1.5).pow(state.matrixUpgrades?.mcAmp || 0)
    .mul(getCosmicScaleMult(state))
    .mul(hasLoomThread(state, 'matrix') ? 3 : 1);
}

function randomRawChar() {
  return CHARSET[Math.floor(Math.random() * CHARSET.length)];
}

export function generateMatrixBoard(state, sourceStr = null) {
  let chars = '';
  if (typeof sourceStr === 'string' && sourceStr.length > 0) {
    chars = sourceStr.slice(0, 16);
  }
  while (chars.length < 16) {
    chars += randomRawChar();
  }

  const wildCount = Math.min(16, state.matrixUpgrades?.wildcardTiles || 0);
  const wildIndices = new Set();
  while (wildIndices.size < wildCount) {
    wildIndices.add(Math.floor(Math.random() * 16));
  }

  const cells = [];
  for (let i = 0; i < 16; i++) {
    cells.push({
      char: chars[i],
      used: false,
      wildcard: wildIndices.has(i)
    });
  }

  return {
    cells,
    carved: [],
    rerollsLeft: state.matrixUpgrades?.boardRerolls || 0,
    cashedOut: false
  };
}

export function isMatrixAdjacent(idxA, idxB, allowDiagonal, board = null) {
  if (idxA === idxB) return false;
  if (board && board.cells) {
    if (board.cells[idxA]?.wildcard || board.cells[idxB]?.wildcard) return true;
  }
  const rA = Math.floor(idxA / 4);
  const cA = idxA % 4;
  const rB = Math.floor(idxB / 4);
  const cB = idxB % 4;
  const dr = Math.abs(rA - rB);
  const dc = Math.abs(cA - cB);
  if (allowDiagonal) return dr <= 1 && dc <= 1;
  return dr + dc === 1;
}

export function evaluateCarvedSubstring(str, state, wildcardCount = 0) {
  const matches = [];
  let rawScore = 0;

  if (str.length >= 4) {
    for (const rule of RULES) {
      if (!state.unlockedRules.includes(rule.id)) continue;
      if (rule.check(str, 0)) {
        const rank = RARITY_RANK[rule.rarity] || 1;
        const pts = Math.pow(2, rank - 1) * 2;
        matches.push({ id: rule.id, name: rule.name, rarity: rule.rarity, pts });
        rawScore += pts;
      }
    }
  }

  const lenMult = str.length > 4 ? 1 + (str.length - 4) * 0.15 : 1;
  const wildMult = 1 + wildcardCount * 0.25;
  const score = Math.max(0, Math.round(rawScore * lenMult * wildMult));

  matches.sort((a, b) => (RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity]) || (b.pts - a.pts));
  return { str, matches, score };
}

export function carveMatrixPath(board, pathIndices, state) {
  if (!board || board.cashedOut || !Array.isArray(pathIndices) || pathIndices.length < 4) {
    return null;
  }
  const allowDiagonal = (state.matrixUpgrades?.diagonalTrace || 0) > 0;
  const seen = new Set();

  for (let i = 0; i < pathIndices.length; i++) {
    const idx = pathIndices[i];
    if (idx < 0 || idx >= 16 || seen.has(idx) || board.cells[idx].used) return null;
    if (i > 0 && !isMatrixAdjacent(pathIndices[i - 1], idx, allowDiagonal, board)) return null;
    seen.add(idx);
  }

  let str = '';
  let wildcardCount = 0;
  for (const idx of pathIndices) {
    board.cells[idx].used = true;
    str += board.cells[idx].char;
    if (board.cells[idx].wildcard) wildcardCount += 1;
  }

  const result = evaluateCarvedSubstring(str, state, wildcardCount);
  if (!Array.isArray(state.matrixCarvedRules)) state.matrixCarvedRules = [];
  let newOverdrives = 0;
  for (const m of result.matches) {
    if (!state.matrixCarvedRules.includes(m.id)) {
      state.matrixCarvedRules.push(m.id);
      newOverdrives += 1;
    }
  }

  const entry = {
    str: result.str,
    matches: result.matches,
    score: result.score,
    tileCount: pathIndices.length,
    newOverdrives
  };
  board.carved.push(entry);
  return entry;
}

export function rerollMatrixRemaining(board) {
  if (!board || board.cashedOut || board.rerollsLeft <= 0) return false;
  let changed = false;
  for (const cell of board.cells) {
    if (!cell.used) {
      cell.char = randomRawChar();
      changed = true;
    }
  }
  if (!changed) return false;
  board.rerollsLeft -= 1;
  return true;
}

export function getMatrixBoardReward(board, state) {
  if (!board) return { mc: D(0), fullClear: false, usedCount: 0, baseScore: 0 };
  const usedCount = board.cells.filter((c) => c.used).length;
  const fullClear = usedCount === 16;
  const baseScore = board.carved.reduce((sum, c) => sum + c.score, 0);
  const clearBonus = fullClear ? 3 : 1;
  const mc = baseScore > 0 ? D(baseScore).mul(clearBonus).mul(getMatrixMcMult(state)).floor() : D(0);
  return { mc: baseScore > 0 && mc.lt(1) ? D(1) : mc, fullClear, usedCount, baseScore };
}

export function autoBuySecretMatrixUpgrades(state) {
  if (!state.matrixUpgrades) state.matrixUpgrades = {};
  const defeatedBought = (state.matrixUpgrades.defeatHim || 0) > 0;
  if (!defeatedBought && D(state.matrixCores || 0).lt(100000)) return false;
  let changed = false;
  for (const upg of MATRIX_UPGRADES) {
    let level = state.matrixUpgrades[upg.id] || 0;
    while (level < upg.maxLevel) {
      const cost = getMatrixUpgradeCost(upg.id, level);
      const currentMc = D(state.matrixCores || 0);
      if (currentMc.lt(cost)) break;
      if (!defeatedBought && currentMc.sub(cost).lt(100000)) break;
      state.matrixCores = currentMc.sub(cost);
      level += 1;
      state.matrixUpgrades[upg.id] = level;
      changed = true;
    }
  }
  return changed;
}

export function cashOutMatrixBoard(board, state) {
  if (!board || board.cashedOut || board.carved.length === 0) return D(0);
  const { mc, fullClear } = getMatrixBoardReward(board, state);
  board.cashedOut = true;
  if (mc.gt(0)) {
    state.matrixCores = D(state.matrixCores || 0).add(mc);
  }
  if (fullClear) {
    state.matrixBoardsCleared = (state.matrixBoardsCleared || 0) + 1;
  }
  autoBuySecretMatrixUpgrades(state);
  return mc;
}
