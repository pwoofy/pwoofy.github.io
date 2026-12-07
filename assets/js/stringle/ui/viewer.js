import { D } from '../bignum.js';
import { RARITY_RANK } from '../data.js';
import { formatMult, formatNum } from '../format.js';

export function initViewer(ctx) {
  let sessionTop = [];
  let sessionRolls = 0;
  let selectedSnapshot = null;

  const sessionListEl = document.getElementById('viewer-session-list');
  const overallListEl = document.getElementById('viewer-overall-list');
  const detailEl = document.getElementById('viewer-detail');

  function insertTopFive(list, snapshot) {
    list.push(snapshot);
    list.sort((a, b) => D(b.pts).cmp(D(a.pts)));
    if (list.length > 5) list.length = 5;
    return list.includes(snapshot);
  }

  function renderDetail(snap) {
    if (!snap) {
      detailEl.innerHTML = '<div class="dim">select a roll above to inspect its attributes at the time of rolling.</div>';
      return;
    }

    const timeStr = snap.time ? new Date(snap.time).toLocaleTimeString() : '--';
    const sortedMatches = (snap.matches || [])
      .slice()
      .sort((a, b) => (RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity]) || D(b.earned).cmp(D(a.earned)));

    const matchRows = sortedMatches.length > 0
      ? sortedMatches.map((m) => `
          <div class="match-row rarity-${m.rarity}">
            <span>${m.name}</span>
            <span>+${formatNum(m.earned)}</span>
          </div>
        `).join('')
      : '<div class="dim">no rules matched.</div>';

    const critTag = snap.crit ? ` [LUCKY ${snap.critMult || 2}x]` : '';

    detailEl.innerHTML = `
      <div class="viewer-detail-header">
        <span class="viewer-detail-str">${snap.str}</span>
        <span class="gain-text">+${formatNum(snap.pts)}${critTag}</span>
      </div>
      <div class="viewer-attrs">
        <span>len: ${snap.length}</span>
        <span>[None]s: ${snap.noneCount}</span>
        <span>multi at roll: ${formatMult(snap.mult || 1)}x</span>
        <span>time: ${timeStr}</span>
      </div>
      <div class="viewer-matches">${matchRows}</div>
    `;
  }

  function renderList(container, list) {
    container.innerHTML = '';
    if (list.length === 0) {
      container.innerHTML = '<div class="dim">none yet.</div>';
      return;
    }

    list.forEach((snap, idx) => {
      const btn = document.createElement('button');
      btn.className = 'viewer-item';
      if (selectedSnapshot === snap) btn.classList.add('selected');
      btn.innerHTML = `
        <span class="viewer-item-str">#${idx + 1} ${snap.str}</span>
        <span class="viewer-item-pts">+${formatNum(snap.pts)}</span>
      `;
      btn.addEventListener('click', () => {
        selectedSnapshot = snap;
        renderLists();
        renderDetail(selectedSnapshot);
      });
      container.appendChild(btn);
    });
  }

  function renderLists() {
    renderList(sessionListEl, sessionTop);
    renderList(overallListEl, ctx.getState().topOverall);
  }

  function recordRoll(snapshot) {
    sessionRolls += 1;
    const sChanged = insertTopFive(sessionTop, snapshot);
    const oChanged = insertTopFive(ctx.getState().topOverall, snapshot);
    if (sChanged || oChanged) renderLists();
  }

  function resetSession() {
    sessionTop = [];
    sessionRolls = 0;
    selectedSnapshot = null;
    renderDetail(null);
  }

  return {
    recordRoll,
    renderLists,
    renderDetail,
    resetSession,
    getSessionBest: () => sessionTop[0] || null,
    getSessionRolls: () => sessionRolls
  };
}
