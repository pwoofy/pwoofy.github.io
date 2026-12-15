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
    isUnlocked: (s) => (s.totalCrystallizations || 0) > 0 || D(s.crystalPoints || 0).gt(0),
    body: `
      <h3>Crystallize (CS), Garden &amp; Facet Forge</h3>
      <p>Unlocks at 100 Prismite (Depth 50+). Crystallizing gives Crystallized Seeds (CS) and opens a 5×5 Crystal Garden where mature adjacent crystals cross-breed into rarer species. Discovering all 6 unlocks the Facet Forge and Firewall World 2: The Grasslands.</p>
    `
  }
];

export function initGuide(ctx) {
  let selectedId = 'basics';
  const sidebarEl = document.getElementById('guide-sidebar');
  const contentEl = document.getElementById('guide-content');

  function render() {
    const state = ctx.getState();
    const unlocked = GUIDE_SECTIONS.filter((sec) => sec.isUnlocked(state));
    if (!unlocked.some((sec) => sec.id === selectedId)) {
      selectedId = unlocked[0].id;
    }

    sidebarEl.innerHTML = '';
    for (const sec of unlocked) {
      const btn = document.createElement('button');
      btn.className = `guide-side-btn${sec.id === selectedId ? ' active' : ''}`;
      btn.textContent = sec.title;
      btn.addEventListener('click', () => {
        selectedId = sec.id;
        render();
      });
      sidebarEl.appendChild(btn);
    }

    const current = unlocked.find((sec) => sec.id === selectedId) || unlocked[0];
    contentEl.innerHTML = current.body;
  }

  return { render };
}
