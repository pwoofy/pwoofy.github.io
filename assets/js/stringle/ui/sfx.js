import { RARITY_RANK } from '../data.js';

export function initSfx(ctx) {
  let audioCtx = null;

  function playTone(freq, duration, type = 'square', vol = 0.03) {
    if (!ctx.getState().sfxEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      return;
    }
  }

  function playRollChime(matches) {
    if (!ctx.getState().sfxEnabled || matches.length === 0) return;
    const topRank = RARITY_RANK[matches[0].rarity] || 1;
    if (topRank >= 5) {
      playTone(523, 0.12, 'triangle', 0.06);
      setTimeout(() => playTone(659, 0.12, 'triangle', 0.06), 80);
      setTimeout(() => playTone(1046, 0.25, 'triangle', 0.07), 160);
    } else if (topRank >= 3) {
      playTone(440, 0.1, 'triangle', 0.05);
      setTimeout(() => playTone(660, 0.16, 'triangle', 0.05), 75);
    } else if (topRank === 2) {
      playTone(392, 0.1, 'sine', 0.04);
    }
  }

  return { playTone, playRollChime };
}
