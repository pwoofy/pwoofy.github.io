import { D } from '../bignum.js';
import { getFirewallEverMax } from '../engine.js';

const GUIDE_SECTIONS = [
  {
    id: 'basics',
    title: 'rolling & rules',
    isUnlocked: () => true,
    body: `
      <h3>Rolling &amp; Rules (The Start)</h3>
      <p>Okay so you open the game and you're rolling 16-character strings. Every slot at the front can roll <code>[None]</code> (shown as <code>∅</code>), which shrinks your string down to a minimum of 4 chars. Shorter strings make stuff like "all letters" or "4 chars only" way easier, while longer strings give you more room to hit substring rules.</p>
      <p><strong>What you should actually do:</strong> Just buy new Rules in the <strong>shop</strong> whenever you can. More rules = more overlapping hits on the same roll = big number go up. Once you can afford <strong>Overclock Surge</strong>, pop it when you're pushing for 100k points.</p>
    `
  },
  {
    id: 'rebirth',
    title: 'rebirth (RP)',
    isUnlocked: (s) => s.totalRebirths > 0 || D(s.rebirthPoints).gt(0),
    body: `
      <h3>Rebirth (RP)</h3>
      <p>Your first actual reset layer. RP scales off <strong>total points earned this rebirth</strong> — meaning you don't have to hoard points and stare at the screen, just spend them on upgrades.</p>
      <p><strong>What to prioritize:</strong> Grab <strong>instant reveal</strong> and <strong>keep auto</strong> ASAP so you're not waiting for 16 slots to lock in one by one. Also check the <strong>automation</strong> sub-tab under Upgrades — once you unlock roll &amp; rule autobuyers, early rebirths become basically free.</p>
    `
  },
  {
    id: 'prestige',
    title: 'prestige (PP)',
    isUnlocked: (s) => s.totalPrestiges > 0 || D(s.prestigePoints).gt(0),
    body: `
      <h3>Prestige (PP)</h3>
      <p>Unlocks at 25 RP. Yes, it wipes your RP and rebirth upgrades, but it unlocks the actual mid-game mechanics: <strong>The Mutator</strong>, <strong>Synthesizers</strong>, and <strong>Slot Filters</strong>.</p>
      <p><strong>The play here:</strong> Unlock <strong>Synthesizers</strong> and <strong>The Mutator</strong> first. And don't ignore <strong>Slot Filters</strong> — clicking a slot on the roll screen lets you force digits or hex at a small point tax, which is super handy for hunting specific rare rules.</p>
    `
  },
  {
    id: 'mutator',
    title: 'the mutator',
    isUnlocked: (s) => (s.prestigeUpgrades?.mutator || 0) > 0,
    body: `
      <h3>The Mutator</h3>
      <p>Take any of your last 50 rolls and manually nudge, flip case, or swap characters to force rare rules. Cashing in gives you <strong>Mutation Charges</strong>, which permanently boost your global point multiplier.</p>
      <p><strong>Quick tip:</strong> Hover over the roll picker (it pauses auto-refreshing while your mouse is over it), grab something that's 1–2 edits away from a Legendary or Mythic rule, and cash it in. Free multiplier.</p>
    `
  },
  {
    id: 'synths',
    title: 'synthesizers',
    isUnlocked: (s) => (s.prestigeUpgrades?.synthesizers || 0) > 0,
    body: `
      <h3>Synthesizers</h3>
      <p>Classic idle generator cascade: Tier 4 makes Tier 3, Tier 3 makes Tier 2, Tier 2 makes Tier 1, and Tier 1 makes <strong>Entropy</strong>. Entropy multiplies your roll points and is one of the 3 requirements for Ascension.</p>
      <p><strong>What to do:</strong> Hit <strong>buy max synths</strong> whenever your points jump, and spend Entropy on <strong>tickspeed</strong>. Once you unlock the Synth autobuyer later, you never have to touch this manually again.</p>
    `
  },
  {
    id: 'ascension',
    title: 'ascension & trials',
    isUnlocked: (s) => s.totalAscensions > 0 || D(s.ascensionPoints).gt(0),
    body: `
      <h3>Ascension (AP) &amp; Trials</h3>
      <p>Needs <strong>1Qd points</strong>, <strong>1Dd entropy</strong>, and <strong>1,000 PP</strong>. AP gain is a balanced 3-way split of all three — so you can't just cheese 10B AP with 10k PP and 1e100 Entropy anymore.</p>
      <p><strong>How to deal with it:</strong> Push all 3 resources together before ascending. Unlock <strong>The Crucible (Trials)</strong> and clear all 4 challenges for permanent multipliers, and grab <strong>Passive RP</strong> so PP runs stop being a chore.</p>
    `
  },
  {
    id: 'reascension',
    title: 're:ascension & compiler',
    isUnlocked: (s) => s.totalReAscensions > 0 || D(s.reAscensionPoints).gt(0),
    body: `
      <h3>re:Ascension (R:AP) &amp; The Compiler</h3>
      <p>First R:AP costs 10B AP; every R:AP after that comes from <strong>Compiled Bytes (CB)</strong>. Whenever a normal roll matches a live spec in the Compiler, it automatically compiles into CB.</p>
      <p><strong>How to deal with it:</strong> Buy <strong>Parallel Compiler</strong> and <strong>Byte Amp</strong> so your auto-roller farms CB in the background. Longer CB runs beat spamming tiny resets now. Your main goal here is <strong>1,000 R:AP</strong> to unlock <strong>The Firewall</strong>.</p>
    `
  },
  {
    id: 'firewall',
    title: 'the firewall & reboot',
    isUnlocked: (s) => (s.reAscensionUpgrades?.theFirewall || 0) > 0,
    body: `
      <h3>The Firewall &amp; Reboot (RC)</h3>
      <p>Pure 16-char combat gauntlet. Every strike rolls a raw 16-char string and turns matched rules into ATK &amp; DEF. Clearing a stage awards FP and unlocks the next stage.</p>
      <p><strong>The roadmap:</strong> Push to Stage 10 (Auto-Battler), Stage 25 (<strong>Reboot / RC</strong>), Stage 50 (FP autobuyer), and Stage 150 (Tier 2 FP upgrades). If <strong>Warm Boot</strong> ever drops you on a stage that's too tough after a Reboot, just use the <strong>stage jump</strong> box at the top to drop down and farm FP.</p>
    `
  },
  {
    id: 'research',
    title: 'research (the pipeline)',
    isUnlocked: (s) => getFirewallEverMax(s) >= 500,
    body: `
      <h3>Research: The Pipeline (Stage 500+)</h3>
      <p>Pick a roll from the pool and chain 2–4 string operators (reverse, swap case, caesar, mirror, strip vowels, sort) to satisfy the live contract. Builds a streak and gives you <strong>Flux</strong>.</p>
      <p><strong>Why you need this:</strong> At <strong>Stage 750</strong>, Firewall difficulty hits a brick wall. Flux directly <strong>exponentiates</strong> your Firewall ATK &amp; DEF, so stack a solid streak, grab <strong>Streak Shield</strong>, and combine Flux with the 1qd+ RC Reboot upgrades to push to Stage 1,000.</p>
    `
  },
  {
    id: 'matrix',
    title: 'the matrix',
    isUnlocked: (s) => getFirewallEverMax(s) >= 1000,
    body: `
      <h3>The Matrix (Stage 1,000+)</h3>
      <p>Loads a 16-char string into a 4×4 grid. Trace paths of 4+ adjacent tiles to carve substrings, earn <strong>Matrix Cores (MC)</strong>, and permanently <strong>Overdrive (×2.5)</strong> any rule you carve. Full 16/16 clears give ×3 MC.</p>
      <p><strong>The secret:</strong> Stage 1,001 is completely impossible right now. Keep upgrading the Matrix (Diagonal Trace + Wildcards first) and farming MC until you hit <strong>100,000 MC</strong> — you'll know what to do when the upgrades change.</p>
    `
  },
  {
    id: 'transcendence',
    title: 'transcendence & loom',
    isUnlocked: (s) => Boolean(s.architectDefeated) || (s.totalTranscendences || 0) > 0,
    body: `
      <h3>Transcendence (TP) &amp; The Loom</h3>
      <p>You shattered Stage 1,001 and beat the Architect. Transcending wipes everything below it for <strong>TP</strong> and unlocks <strong>The Loom</strong>.</p>
      <p><strong>How to deal with it:</strong> Grab <strong>Eternal Architecture</strong> (keeps Firewall unlocked at Stage 100 milestones) and <strong>Passive Ascension</strong>. In <strong>The Loom</strong>, swap your Reality Threads depending on what you're pushing right now — Crimson for Firewall, Matrix for MC, Gilded for Points.</p>
    `
  },
  {
    id: 'singularity',
    title: 'singularity & dilation',
    isUnlocked: (s) => (s.totalSingularities || 0) > 0 || D(s.singularityPoints || 0).gt(0),
    body: `
      <h3>Singularity (SP) &amp; Time Dilation</h3>
      <p>Unlocks at 1,000 TP. Collapsing gives <strong>SP</strong> and unlocks <strong>Time Dilation</strong>. While Dilated, your point multipliers get crushed to <code>^0.55</code>, but pushing Points earns <strong>Tachyon Shards (TS)</strong>.</p>
      <p><strong>The loop:</strong> Dip into Dilation, roll until TS gain slows down, then exit Dilation to claim them. TS passively generates <strong>Dilated Time (DT)</strong>, which gives a global exponent to Points, Firewall, and TP.</p>
    `
  },
  {
    id: 'numerator',
    title: 'the numerator',
    isUnlocked: (s) => (s.totalSingularities || 0) > 0,
    body: `
      <h3>The Numerator (Post-Singularity)</h3>
      <p>A number-forging mini-game (0 to 1,000,000) using RNGdle-style badges for <strong>Essence Points (EP)</strong>. Roll a starting seed, then pick from a hand of math ops to steer your number into rare badges.</p>
      <p><strong>How to play it:</strong> Every op you chain boosts your EP multiplier, so try to chain ops toward palindromes, powers, or clean endings before cashing out. EP boosts TP, Tachyon Shards, and (with Singularity Echo) SP.</p>
    `
  },
  {
    id: 'fusion',
    title: 'ignition & quarry',
    isUnlocked: (s) => (s.totalIgnitions || 0) > 0 || D(s.stellarCores || 0).gt(0),
    body: `
      <h3>Stellar Ignition (SC) &amp; The Quarry</h3>
      <p>Unlocks at 1,000 SP. Igniting gives <strong>Stellar Cores (SC)</strong> and opens <strong>The Quarry</strong>. Every colored block has HP — your <strong>Pickaxe Power</strong> is your damage per tap. Nothing stops you from smacking a Solarium block right away, it'll just take forever until you upgrade your pickaxe.</p>
      <p><strong>How to deal with it:</strong> Mine Iron &amp; Cobalt first for <strong>Sharper Pickaxe</strong> and <strong>Shockwave Swing</strong>, grab <strong>Auto-Drill</strong> with Crimsonite, and turn off <strong>auto-regen</strong> when you want to full-clear your max depth. At <strong>Depth 50+</strong>, <strong>Prismite</strong> starts spawning.</p>
    `
  },
  {
    id: 'crystallize',
    title: 'crystallize & garden',
    isUnlocked: (s) => (s.totalCrystallizations || 0) > 0 || D(s.crystalPoints || 0).gt(0),
    body: `
      <h3>Crystallize (CS), Garden &amp; Facet Forge</h3>
      <p>Unlocks at 100 Prismite (Depth 50+). Crystallizing gives <strong>Crystallized Seeds (CS)</strong> and opens a 5×5 <strong>Crystal Garden</strong>.</p>
      <p><strong>How to deal with it:</strong> Plant Quartz and Amethyst next to empty tiles — mature adjacent crystals cross-breed into rarer species (Emerald, Ruby, Sapphire, Prism). Once you've discovered all 6 species, the <strong>Facet Forge</strong> sub-tab unlocks: transmute your best 16-char rolls into <strong>Cut Gems</strong> and equip up to 3 for permanent boosts!</p>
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
