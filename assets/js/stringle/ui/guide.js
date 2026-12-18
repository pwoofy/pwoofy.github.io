import { D } from '../bignum.js';
import { getFirewallEverMax } from '../engine.js';

const GUIDE_SECTIONS = [
  {
    id: 'basics',
    title: 'rolling & rules',
    isUnlocked: () => true,
    body: `
      <h3>Rolling &amp; Rules</h3>
      <p>You roll 16-character strings. Every slot at the front can roll <code>[None]</code> (shown as <code>∅</code>), which shrinks your string down to a minimum of 4 chars. Shorter strings make stuff like "all letters" or "4 chars only" way easier, while longer strings give you more room to hit substring rules.</p>
    `
  },
  {
    id: 'rebirth',
    title: 'rebirth (RP)',
    isUnlocked: (s) => s.totalRebirths > 0 || D(s.rebirthPoints).gt(0),
    body: `
      <h3>Rebirth (RP)</h3>
      <p>Your first actual reset layer. RP scales off total points earned this rebirth, so you don't have to hoard points and stare at the screen. Just spend them on upgrades.</p>
    `
  },
  {
    id: 'prestige',
    title: 'prestige (PP)',
    isUnlocked: (s) => s.totalPrestiges > 0 || D(s.prestigePoints).gt(0),
    body: `
      <h3>Prestige (PP)</h3>
      <p>Unlocks at 25 RP. It wipes your RP and rebirth upgrades, but it unlocks the actual mid-game mechanics: The Mutator, Synthesizers, and Slot Filters.</p>
    `
  },
  {
    id: 'mutator',
    title: 'the mutator',
    isUnlocked: (s) => (s.prestigeUpgrades?.mutator || 0) > 0,
    body: `
      <h3>The Mutator</h3>
      <p>Take any of your last 50 rolls and manually nudge, flip case, or swap characters to force rare rules. Cashing in gives you Mutation Charges, which permanently boost your global point multiplier.</p>
    `
  },
  {
    id: 'synths',
    title: 'synthesizers',
    isUnlocked: (s) => (s.prestigeUpgrades?.synthesizers || 0) > 0,
    body: `
      <h3>Synthesizers</h3>
      <p>Classic idle generator cascade: Tier 4 makes Tier 3, Tier 3 makes Tier 2, Tier 2 makes Tier 1, and Tier 1 makes Entropy. Entropy multiplies your roll points and is one of the 3 requirements for Ascension.</p>
    `
  },
  {
    id: 'ascension',
    title: 'ascension & trials',
    isUnlocked: (s) => s.totalAscensions > 0 || D(s.ascensionPoints).gt(0),
    body: `
      <h3>Ascension (AP) &amp; Trials</h3>
      <p>Needs 1Qd points, 1Dd entropy, and 1,000 PP. AP gain is a balanced 3-way split of all three, so you have to push all of them together instead of letting one stat carry.</p>
    `
  },
  {
    id: 'reascension',
    title: 're:ascension & compiler',
    isUnlocked: (s) => s.totalReAscensions > 0 || D(s.reAscensionPoints).gt(0),
    body: `
      <h3>re:Ascension (R:AP) &amp; The Compiler</h3>
      <p>First R:AP costs 10B AP; every R:AP after that comes from Compiled Bytes (CB). Whenever a normal roll matches a live spec in the Compiler, it automatically compiles into CB.</p>
    `
  },
  {
    id: 'firewall',
    title: 'the firewall & reboot',
    isUnlocked: (s) => (s.reAscensionUpgrades?.theFirewall || 0) > 0,
    body: `
      <h3>The Firewall &amp; Reboot (RC)</h3>
      <p>Pure 16-char combat gauntlet. Every strike rolls a raw 16-char string and turns matched rules into ATK and DEF. Clearing a stage awards FP and unlocks the next stage, with Reboot (RC) unlocking at Stage 25.</p>
    `
  },
  {
    id: 'research',
    title: 'research (the pipeline)',
    isUnlocked: (s) => getFirewallEverMax(s) >= 500,
    body: `
      <h3>Research: The Pipeline (Stage 500+)</h3>
      <p>Pick a roll from the pool and chain 2 to 4 string operators (reverse, swap case, caesar, mirror, strip vowels, sort) to satisfy the live contract. Builds a streak and gives you Flux, which exponentiates your Firewall ATK and DEF.</p>
    `
  },
  {
    id: 'matrix',
    title: 'the matrix',
    isUnlocked: (s) => getFirewallEverMax(s) >= 1000,
    body: `
      <h3>The Matrix (Stage 1,000+)</h3>
      <p>Loads a 16-char string into a 4×4 grid. Trace paths of 4+ adjacent tiles to carve substrings, earn Matrix Cores (MC), and permanently Overdrive (×2.5) any rule you carve. Full 16/16 clears give ×3 MC.</p>
    `
  },
  {
    id: 'transcendence',
    title: 'transcendence & loom',
    isUnlocked: (s) => Boolean(s.architectDefeated) || (s.totalTranscendences || 0) > 0,
    body: `
      <h3>Transcendence (TP) &amp; The Loom</h3>
      <p>Transcending wipes everything below it for TP and unlocks The Loom, where you can weave swappable Reality Threads to channel boosts into whichever layer you're pushing.</p>
    `
  },
  {
    id: 'singularity',
    title: 'singularity & dilation',
    isUnlocked: (s) => (s.totalSingularities || 0) > 0 || D(s.singularityPoints || 0).gt(0),
    body: `
      <h3>Singularity (SP) &amp; Time Dilation</h3>
      <p>Unlocks at 1,000 TP. Collapsing gives SP and unlocks Time Dilation. While Dilated, your point multipliers get crushed to <code>^0.55</code>, but pushing Points earns Tachyon Shards (TS) that passively generate Dilated Time for a global exponent.</p>
    `
  },
  {
    id: 'numerator',
    title: 'the numerator',
    isUnlocked: (s) => (s.totalSingularities || 0) > 0,
    body: `
      <h3>The Numerator</h3>
      <p>A number-forging mini-game (0 to 1,000,000) using RNGdle-style badges for Essence Points (EP). Roll a starting seed, then pick from a hand of math ops to steer your number into rare badges before cashing out.</p>
    `
  },
  {
    id: 'fusion',
    title: 'ignition & quarry',
    isUnlocked: (s) => (s.totalIgnitions || 0) > 0 || D(s.stellarCores || 0).gt(0),
    body: `
      <h3>Stellar Ignition (SC) &amp; The Quarry</h3>
      <p>Unlocks at 1,000 SP. Igniting gives Stellar Cores (SC) and opens The Quarry. Every colored block has HP and your Pickaxe Power is your damage per tap. At Depth 50+, Prismite starts spawning.</p>
    `
  },
  {
    id: 'crystallize',
    title: 'crystallize & garden',
    era: 0,
    isUnlocked: (s) => (s.totalCrystallizations || 0) > 0 || D(s.crystalPoints || 0).gt(0),
    body: `
      <h3>Crystallize (CS), Garden &amp; Facet Forge</h3>
      <p>Unlocks at 100 Prismite (Depth 50+). Crystallizing gives Crystallized Seeds (CS) and opens a 5×5 Crystal Garden where mature adjacent crystals cross-breed into rarer species. Discovering all 6 unlocks the Facet Forge and Firewall World 2: The Grasslands.</p>
    `
  },
  {
    id: 'reinc_1_ante',
    title: 'ante & soul',
    era: 1,
    isUnlocked: (s) => (s.reincarnations || 0) >= 1,
    body: `
      <h3>Ante &amp; Soul</h3>
      <p>Reincarnating wipes all prior reset layers and turns the roll into a round-based score chase. Beat the Ante target within 5 rolls to earn Soul Points (plus bonus Soul for leftover rolls) and climb through 3 rounds per Ante.</p>
    `
  },
  {
    id: 'reinc_1_jokers',
    title: 'jokers & enchants',
    era: 1,
    isUnlocked: (s) => (s.reincarnations || 0) >= 1,
    body: `
      <h3>Jokers &amp; Slot Enchants</h3>
      <p>Spend Soul Points on up to 5 Jokers that trigger multipliers based on what you roll. You can also enchant any of the 16 roll slots: Gold gives +50% score when not [None], Steel gives +25% passive mult every roll even if [None], Glass gives ×2 score when active with a 15% shatter chance per roll, and Chrome gives +100% score when that slot rolls a digit (0-9).</p>
    `
  },
  {
    id: 'reinc_1_helix',
    title: 'helix star chart',
    era: 1,
    isUnlocked: (s) => (s.reincarnations || 0) >= 1 && (D(s.phantasm || 0).gte(1000) || D(s.helix || 0).gt(0) || (s.totalHelixResets || 0) > 0),
    body: `
      <h3>Helix (HX) &amp; The Star Chart</h3>
      <p>Unlocks at 1,000 Phantasm. Resetting your R1 run gives Helix (HX), which you spend to forge Gene Stars and slot them into a 5×5 Star Chart. There are 4 star types: <strong>✦ Score</strong> (boosts R1 score), <strong>◈ Soul</strong> (boosts Soul gain), <strong>✧ Phantasm</strong> (boosts Phantasm gain), and <strong>☀ Nova</strong> (boosts all 4 orthogonally adjacent stars).</p>
      <p>Let's look at an example. If you put a <strong>☀ Nova Star</strong> in the middle and surround it with Score/Phantasm stars like this:</p>
      <div style="display:grid;grid-template-columns:repeat(3,44px);gap:4px;margin:8px 0;">
        <div class="star-chart-cell"><span class="dim">·</span></div>
        <div class="star-chart-cell" style="border-color:#38bdf8;color:#ff4d6d;"><span class="star-sym">✦</span></div>
        <div class="star-chart-cell"><span class="dim">·</span></div>
        <div class="star-chart-cell" style="border-color:#c084fc;color:#c084fc;"><span class="star-sym">✧</span></div>
        <div class="star-chart-cell" style="border-color:#facc15;color:#4ade80;"><span class="star-sym">☀</span></div>
        <div class="star-chart-cell" style="border-color:#38bdf8;color:#ff4d6d;"><span class="star-sym">✦</span></div>
        <div class="star-chart-cell"><span class="dim">·</span></div>
        <div class="star-chart-cell" style="border-color:#facc15;color:#facc15;"><span class="star-sym">◈</span></div>
        <div class="star-chart-cell"><span class="dim">·</span></div>
      </div>
      <p>All 4 stars touching the center <strong>☀ Nova</strong> get multiplied by its adjacency bonus! Click any star in your inventory, then click a slot on the 5×5 chart to place it (or salvage extra stars for +3 HX each).</p>
      <p>At <strong>100 HX</strong>, you unlock <strong>⚡ Generator Stars</strong> and the <strong>Star Forge</strong> sub-tab. Slotting Generator Stars passively produces <strong>Star Fragments (SF)</strong> every second, which you spend to promote star rarities (Common up to Mythic) and unlock geometric <strong>Constellation Patterns</strong> (like The Cross, Four Corners, The Halo, and Full Sky) that trigger huge multipliers whenever your 5×5 chart forms those shapes.</p>
    `
  },
  {
    id: 'reinc_1_nebula',
    title: 'nebula & astral',
    era: 1,
    isUnlocked: (s) => (s.reincarnations || 0) >= 1 && (D(s.starFragments || 0).gte(1e8) || D(s.nebula || 0).gt(0) || (s.totalNebulas || 0) > 0),
    body: `
      <h3>Nebula (NB) &amp; Astral Milestones</h3>
      <p>Unlocks at 100M Star Fragments (SF). Condensing into Nebula resets your R1 run, Helix, Star Chart, and SF for Nebula (NB). As your total NB earned grows, you automatically unlock 6 permanent Astral Milestones (keeping Constellations, Unbreakable Glass, Full AFK Auto-Restart, Passive Helix, extra Joker Slots, and ×5 Star Chart multipliers), alongside Nebula Upgrades like Cosmic Overdrive and Warp Drive.</p>
    `
  },
  {
    id: 'reinc_2',
    title: 'coming soon',
    era: 2,
    isUnlocked: (s) => (s.reincarnations || 0) >= 2,
    body: `
      <h3>Reincarnation 2</h3>
      <p>Beyond Reincarnation 1 lies the next stage of stringle. Stay tuned for new mechanics.</p>
    `
  }
];

export function initGuide(ctx) {
  let selectedEra = 0;
  let selectedId = 'basics';
  const eraTabsEl = document.getElementById('guide-era-tabs');
  const sidebarEl = document.getElementById('guide-sidebar');
  const contentEl = document.getElementById('guide-content');

  function render() {
    const state = ctx.getState();
    const unlocked = GUIDE_SECTIONS.filter((sec) => ((state.reincarnations || 0) >= 1 && (sec.era || 0) === 0) || sec.isUnlocked(state));
    const eras = [...new Set(unlocked.map((s) => s.era || 0))].sort((a, b) => a - b);

    if (!eras.includes(selectedEra)) selectedEra = eras[eras.length - 1] || 0;

    if (eraTabsEl) {
      eraTabsEl.classList.toggle('hidden', eras.length <= 1);
      eraTabsEl.innerHTML = '';
      for (const era of eras) {
        const btn = document.createElement('button');
        btn.className = `fw-subtab-btn${era === selectedEra ? ' active' : ''}`;
        btn.textContent = `reincarnation ${era}`;
        btn.addEventListener('click', () => {
          selectedEra = era;
          const firstInEra = unlocked.find((s) => (s.era || 0) === era);
          if (firstInEra) selectedId = firstInEra.id;
          render();
        });
        eraTabsEl.appendChild(btn);
      }
    }

    const eraSections = unlocked.filter((sec) => (sec.era || 0) === selectedEra);
    if (!eraSections.some((sec) => sec.id === selectedId)) {
      selectedId = eraSections[0].id;
    }

    sidebarEl.innerHTML = '';
    for (const sec of eraSections) {
      const btn = document.createElement('button');
      btn.className = `guide-side-btn${sec.id === selectedId ? ' active' : ''}`;
      btn.textContent = sec.title;
      btn.addEventListener('click', () => {
        selectedId = sec.id;
        render();
      });
      sidebarEl.appendChild(btn);
    }

    const current = eraSections.find((sec) => sec.id === selectedId) || eraSections[0];
    contentEl.innerHTML = current.body;
  }

  return { render };
}
