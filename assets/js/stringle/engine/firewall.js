import { D } from '../bignum.js';
import { CHARSET, FIREWALL_UPGRADES, MAX_LENGTH, RARITY_RANK, REBOOT_UPGRADES, RULES } from '../data.js';
import { formatNum } from '../format.js';
import { getCritChance, getCritMultiplier, isItemAutoOn } from './core.js';
import { getFluxFirewallExp, getFluxFirewallMult } from './research.js';
import { getCosmicScaleMult, hasLoomThread } from './transcendence.js';
import { getDilatedTimeExp } from './singularity.js';
import { getFacetCombatStats } from './crystallize.js';

const AUTO_INTERVALS = [0, 1500, 1200, 900, 700, 500, 400, 300, 220, 150, 100];

export function getFirewallEverMax(state) {
  return Math.max(state.firewallEverMaxStage || 1, state.firewallMaxStage || 1);
}

export function getAutoBattlerLevel(state) {
  const best = getFirewallEverMax(state);
  return Math.min(10, Math.floor(best / 10));
}

export function getAutoBattlerIntervalMs(state) {
  const lvl = getAutoBattlerLevel(state);
  return AUTO_INTERVALS[lvl] || 0;
}

export function getGauntletSize(state) {
  return Math.max(1, 5 - (state.rebootUpgrades?.gauntletCompress || 0));
}

export function getFirewallUpgradeCost(upgradeId, level) {
  const upg = FIREWALL_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getRebootUpgradeCost(upgradeId, level) {
  const upg = REBOOT_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return D(1, 1e15);
  return D(upg.baseCost).mul(D(upg.costScale).pow(level)).floor();
}

export function getFirewallMaxHp(state) {
  return D(100 + (state.firewallUpgrades.maxHp || 0) * 30);
}

export function getRebootPassiveMult(state) {
  const rc = D(state.rebootCycles || 0);
  if (rc.lte(0)) return D(1);
  const exp = 0.7 + (state.firewallUpgrades?.rcPower || 0) * 0.12;
  return rc.pow(exp).mul(0.5).add(1);
}

export function getFirewallSynergyMult(state) {
  return D(1 + Math.max(0, getFirewallEverMax(state) - 1) * 0.5);
}

export function getFirewallRapMult(state) {
  return D(2.5).pow(state.firewallUpgrades?.rapBoost || 0);
}

export function getFirewallOverdriveMult(state) {
  return D(2.5).pow(state.reAscensionUpgrades?.fwOverdrive || 0);
}

export function getFirewallSingularityMult(state) {
  return D(5).pow(state.reAscensionUpgrades?.fwSingularity || 0);
}

export function getRcHyperdriveMult(state) {
  return D(4).pow(state.reAscensionUpgrades?.rcHyperdrive || 0);
}

export function getRcHyperdriveFpMult(state) {
  return D(5).pow(state.reAscensionUpgrades?.rcHyperdrive || 0);
}

export function getFirewallFpMult(state) {
  const best = getFirewallEverMax(state);
  let mult = getRebootPassiveMult(state)
    .mul(getFirewallOverdriveMult(state))
    .mul(getRcHyperdriveFpMult(state))
    .mul(D(10).pow(state.rebootUpgrades?.omegaKernel || 0))
    .mul(getCosmicScaleMult(state));
  if (best >= 20) mult = mult.mul(2);
  if (best >= 60) mult = mult.mul(2);
  if (best >= 80) mult = mult.mul(2);
  return mult;
}

export function getFirewallEnemyStats(stage, state = null) {
  const s = Math.max(1, stage || 1);
  const canFightArchitect = (state?.matrixUpgrades?.defeatHim || 0) > 0;
  if (s >= 1001) {
    if (!canFightArchitect || s > 1001) {
      return {
        hp: D(1, 1e12),
        atk: D(1, 1e12),
        def: D(1, 1e12),
        fpReward: D(0)
      };
    }
    const s1000 = getFirewallEnemyStats(1000, state);
    return {
      hp: s1000.hp.mul(10),
      atk: s1000.atk.mul(5),
      def: s1000.def.mul(5),
      fpReward: s1000.fpReward.mul(100)
    };
  }
  const exploit = state?.rebootUpgrades?.exploitScaling || 0;
  const scaleFactor = Math.pow(0.96, exploit);
  const hpBase = 1 + 0.65 * scaleFactor;
  const atkBase = 1 + 0.45 * scaleFactor;
  const defBase = 1 + 0.4 * scaleFactor;
  const fpMult = state ? getFirewallFpMult(state) : D(1);
  const over750 = Math.max(0, s - 750);
  const wallSoften = Math.pow(0.85, state?.rebootUpgrades?.wallBreaker || 0);
  const wallMult = over750 > 0 ? D(1.35).pow(over750 * (1 + over750 * 0.015) * wallSoften) : D(1);

  return {
    hp: D(40).mul(D(hpBase).pow(s - 1)).mul(wallMult).floor(),
    atk: D(12).mul(D(atkBase).pow(s - 1)).mul(wallMult).floor(),
    def: D(4).mul(D(defBase).pow(s - 1)).mul(wallMult).floor(),
    fpReward: D(10).mul(D(1.65).pow(s - 1)).mul(fpMult).floor()
  };
}

export function getPendingRC(state) {
  if ((state.firewallMaxStage || 1) < 25) return D(0);
  const best = getFirewallEverMax(state);
  let mult = getFluxFirewallMult(state)
    .mul(getRcHyperdriveMult(state))
    .mul(D(1.75).pow(state.firewallUpgrades?.rcBoost || 0));
  if (best >= 40) mult = mult.mul(2);
  if (best >= 70) mult = mult.mul(1.5);
  if (best >= 90) mult = mult.mul(2);
  const base = D((state.firewallMaxStage - 20) / 5).pow(1.45);
  const res = base.mul(mult).floor();
  return res.lt(1) ? D(1) : res;
}

export function performReboot(state) {
  const gained = getPendingRC(state);
  if (gained.lte(0)) return false;

  state.rebootCycles = D(state.rebootCycles || 0).add(gained);
  state.totalReboots = (state.totalReboots || 0) + 1;
  state.firewallEverMaxStage = getFirewallEverMax(state);
  state.firewallPoints = D(0);
  state.firewallUpgrades = {
    baseAtk: 0, baseDef: 0, atkMult: 0, defMult: 0, maxHp: 0,
    rapBoost: 0, rcBoost: 0, rcPower: 0, atkDefExp: 0
  };

  const warmPct = (state.rebootUpgrades?.warmBoot || 0) * 0.15;
  const startStage = Math.max(1, Math.floor(state.firewallEverMaxStage * warmPct));
  state.firewallMaxStage = startStage;
  startFirewallStage(state, startStage);
  return true;
}

export function startFirewallStage(state, stageNum) {
  const clamped = Math.max(1, Math.min(state.firewallMaxStage || 1, stageNum));
  state.firewallStage = clamped;
  state.firewallWinsOnStage = 0;
  state.firewallPlayerHp = getFirewallMaxHp(state);
  state.firewallEnemyHp = getFirewallEnemyStats(clamped, state).hp;
}

export function executeFirewallStrike(state) {
  const best = getFirewallEverMax(state);
  let str = '';
  for (let i = 0; i < MAX_LENGTH; i++) {
    str += CHARSET[Math.floor(Math.random() * CHARSET.length)];
  }

  let rawAtk = 0;
  let rawDef = 0;
  let matchCount = 0;

  for (const rule of RULES) {
    if (!state.unlockedRules.includes(rule.id)) continue;
    if (rule.check(str, 0)) {
      const rank = RARITY_RANK[rule.rarity] || 1;
      rawAtk += rank * 6;
      rawDef += rank * 3;
      matchCount += 1;
    }
  }

  const ruleBonus = best >= 30 ? 1 + matchCount * 0.1 : 1;
  const rcMult = getRebootPassiveMult(state)
    .mul(getFirewallOverdriveMult(state))
    .mul(getFirewallSingularityMult(state))
    .mul(hasLoomThread(state, 'crimson') ? 10 : 1);
  const baseExp = 1 +
    (state.rebootUpgrades?.kernelOverclock || 0) * 0.04 +
    (state.rebootUpgrades?.omegaKernel || 0) * 0.1 +
    (state.reAscensionUpgrades?.fwSingularity || 0) * 0.02 +
    (state.firewallUpgrades?.atkDefExp || 0) * 0.015 +
    (hasLoomThread(state, 'crimson') ? 0.03 : 0) +
    (best >= 750 ? 0.05 : 0);
  const fluxSyncMult = 1 + (state.rebootUpgrades?.fluxSync || 0) * 0.2;
  const fluxExp = 1 + (getFluxFirewallExp(state) - 1) * fluxSyncMult;
  const exp = baseExp * fluxExp * getDilatedTimeExp(state);

  let atk = D(10 + (state.firewallUpgrades.baseAtk || 0) * 5 + rawAtk)
    .mul(1 + (state.firewallUpgrades.atkMult || 0) * 0.25)
    .mul(ruleBonus)
    .mul(rcMult)
    .pow(exp)
    .floor();
  const def = D(2 + (state.firewallUpgrades.baseDef || 0) * 3 + rawDef)
    .mul(1 + (state.firewallUpgrades.defMult || 0) * 0.25)
    .mul(ruleBonus)
    .mul(rcMult)
    .pow(exp)
    .floor();

  let critTag = '';
  if (best >= 200 && Math.random() < getCritChance(state)) {
    const cm = getCritMultiplier(state);
    atk = atk.mul(cm).floor();
    critTag = ` [CRIT ${cm}x]`;
  }

  const doubleStrike = best >= 100 && Math.random() < 0.25;
  const enemy = getFirewallEnemyStats(state.firewallStage, state);
  const canFightArchitect = (state.matrixUpgrades?.defeatHim || 0) > 0;
  const isImpossible = state.firewallStage > 1001 || (state.firewallStage === 1001 && !canFightArchitect);
  const rawDiff = atk.sub(enemy.def);
  const dmgPerHit = isImpossible ? D(0) : (rawDiff.lt(1) ? D(1) : rawDiff);
  const totalDmg = doubleStrike ? dmgPerHit.mul(2) : dmgPerHit;
  const gauntletSize = state.firewallStage === 1001 ? 1 : getGauntletSize(state);

  state.firewallEnemyHp = D(state.firewallEnemyHp).sub(totalDmg);

  if (state.firewallEnemyHp.lte(0)) {
    let overflow = best >= 350 ? state.firewallEnemyHp.abs() : D(0);
    let kills = 0;
    let stageCleared = false;

    while (true) {
      kills += 1;
      state.firewallPoints = D(state.firewallPoints || 0).add(enemy.fpReward);
      state.firewallWinsOnStage += 1;

      if (state.firewallWinsOnStage >= gauntletSize) {
        stageCleared = true;
        if (state.firewallStage === 1001 && canFightArchitect) {
          state.architectDefeated = true;
        }
        if (state.firewallStage === state.firewallMaxStage) {
          state.firewallMaxStage += 1;
          if (state.firewallMaxStage > (state.firewallEverMaxStage || 1)) {
            state.firewallEverMaxStage = state.firewallMaxStage;
          }
        }
        if (getAutoBattlerLevel(state) >= 1 && state.firewallStage < state.firewallMaxStage) {
          state.firewallStage += 1;
        }
        startFirewallStage(state, state.firewallStage);
        break;
      }

      if (overflow.gte(enemy.hp)) {
        overflow = overflow.sub(enemy.hp);
      } else {
        state.firewallEnemyHp = enemy.hp.sub(overflow);
        break;
      }
    }

    return {
      str,
      stageCleared,
      log: `matched ${matchCount} rules (ATK ${formatNum(atk)}${critTag} / DEF ${formatNum(def)})${doubleStrike ? ' [2x]' : ''} -> ${formatNum(totalDmg)} dmg. ${stageCleared ? `STAGE CLEARED! now stage ${state.firewallStage}.` : `killed ${kills} (+${formatNum(enemy.fpReward.mul(kills))} FP, ${state.firewallWinsOnStage}/${gauntletSize}).`}`
    };
  }

  const rawEnemyDmg = enemy.atk.sub(def);
  const dmgToPlayer = rawEnemyDmg.lt(0) ? D(0) : rawEnemyDmg;
  state.firewallPlayerHp = D(state.firewallPlayerHp).sub(dmgToPlayer);

  if (state.firewallPlayerHp.lte(0)) {
    startFirewallStage(state, state.firewallStage);
    return {
      str,
      stageCleared: false,
      log: `matched ${matchCount} rules (ATK ${formatNum(atk)}${critTag} / DEF ${formatNum(def)}) -> dealt ${formatNum(totalDmg)}, took ${formatNum(dmgToPlayer)}. defeated! stage ${state.firewallStage} reset.`
    };
  }

  return {
    str,
    stageCleared: false,
    log: `matched ${matchCount} rules (ATK ${formatNum(atk)}${critTag} / DEF ${formatNum(def)})${doubleStrike ? ' [2x]' : ''} -> dealt ${formatNum(totalDmg)}, took ${formatNum(dmgToPlayer)} dmg.`
  };
}

export function getGrasslandsEnemyStats(stage) {
  const s = Math.max(1, stage || 1);
  return {
    hp: D(50).mul(D(1.55).pow(s - 1)).floor(),
    atk: D(15).mul(D(1.4).pow(s - 1)).floor(),
    def: D(5).mul(D(1.35).pow(s - 1)).floor(),
    csReward: D(5).mul(s).floor()
  };
}

export function startGrasslandsStage(state, stageNum) {
  const clamped = Math.max(1, Math.min(state.grasslandsMaxStage || 1, stageNum));
  state.grasslandsStage = clamped;
  state.grasslandsWinsOnStage = 0;
  state.grasslandsPlayerHp = getFacetCombatStats(state).maxHp;
  state.grasslandsEnemyHp = getGrasslandsEnemyStats(clamped).hp;
}

export function executeGrasslandsStrike(state) {
  let str = '';
  for (let i = 0; i < MAX_LENGTH; i++) {
    str += CHARSET[Math.floor(Math.random() * CHARSET.length)];
  }

  let matchCount = 0;
  for (const rule of RULES) {
    if (!state.unlockedRules.includes(rule.id)) continue;
    if (rule.check(str, 0)) matchCount += 1;
  }

  // World 2: Grasslands — ATK & DEF are ONLY powered by equipped Facet Forge Cut Gems!
  const gemStats = getFacetCombatStats(state);
  const ruleMult = 1 + matchCount * 0.15;
  const atk = gemStats.atk.mul(ruleMult).floor();
  const def = gemStats.def.mul(ruleMult).floor();
  const enemy = getGrasslandsEnemyStats(state.grasslandsStage || 1);
  const rawDiff = atk.sub(enemy.def);
  const dmg = atk.lte(0) ? D(0) : (rawDiff.lt(1) ? D(1) : rawDiff);

  state.grasslandsEnemyHp = D(state.grasslandsEnemyHp).sub(dmg);

  if (state.grasslandsEnemyHp.lte(0)) {
    state.grasslandsWinsOnStage = (state.grasslandsWinsOnStage || 0) + 1;
    let stageCleared = false;
    if (state.grasslandsWinsOnStage >= 3) {
      stageCleared = true;
      state.crystalPoints = D(state.crystalPoints || 0).add(enemy.csReward);
      if (state.grasslandsStage === state.grasslandsMaxStage) {
        state.grasslandsMaxStage += 1;
      }
      startGrasslandsStage(state, state.grasslandsStage);
    } else {
      state.grasslandsEnemyHp = enemy.hp;
    }
    return {
      str,
      stageCleared,
      log: `[GRASSLANDS] matched ${matchCount} rules (Gem ATK ${formatNum(atk)} / DEF ${formatNum(def)}) -> ${formatNum(dmg)} dmg. ${stageCleared ? `STAGE CLEARED! +${formatNum(enemy.csReward)} CS!` : `defeated (${state.grasslandsWinsOnStage}/3).`}`
    };
  }

  const rawEnemyDmg = enemy.atk.sub(def);
  const dmgToPlayer = rawEnemyDmg.lt(0) ? D(0) : rawEnemyDmg;
  state.grasslandsPlayerHp = D(state.grasslandsPlayerHp).sub(dmgToPlayer);

  if (state.grasslandsPlayerHp.lte(0)) {
    startGrasslandsStage(state, state.grasslandsStage);
    return {
      str,
      stageCleared: false,
      log: `[GRASSLANDS] Gem ATK ${formatNum(atk)} / DEF ${formatNum(def)} -> dealt ${formatNum(dmg)}, took ${formatNum(dmgToPlayer)}. defeated! equip stronger Cut Gems.`
    };
  }

  return {
    str,
    stageCleared: false,
    log: `[GRASSLANDS] matched ${matchCount} rules (Gem ATK ${formatNum(atk)} / DEF ${formatNum(def)}) -> dealt ${formatNum(dmg)}, took ${formatNum(dmgToPlayer)} dmg.`
  };
}

export function runFirewallAutobuyer(state) {
  const everMax = getFirewallEverMax(state);
  if (everMax < 50) return false;
  let bought = false;
  for (const upg of FIREWALL_UPGRADES) {
    if (upg.reqStage && everMax < upg.reqStage) continue;
    if (!isItemAutoOn(state, `fw:${upg.id}`)) continue;
    const lvl = state.firewallUpgrades[upg.id] || 0;
    if (lvl >= upg.maxLevel) continue;
    const cost = getFirewallUpgradeCost(upg.id, lvl);
    if (D(state.firewallPoints).gte(cost)) {
      state.firewallPoints = D(state.firewallPoints).sub(cost);
      state.firewallUpgrades[upg.id] = lvl + 1;
      if (upg.id === 'maxHp') state.firewallPlayerHp = D(state.firewallPlayerHp).add(30);
      bought = true;
    }
  }
  return bought;
}

export function buyMaxFirewallUpgrades(state) {
  const everMax = getFirewallEverMax(state);
  let bought = false;
  for (let guard = 0; guard < 500; guard++) {
    let best = null;
    let bestCost = null;
    for (const upg of FIREWALL_UPGRADES) {
      if (upg.reqStage && everMax < upg.reqStage) continue;
      const lvl = state.firewallUpgrades[upg.id] || 0;
      if (lvl >= upg.maxLevel) continue;
      const cost = getFirewallUpgradeCost(upg.id, lvl);
      if (D(state.firewallPoints).gte(cost) && (!bestCost || cost.lt(bestCost))) {
        best = upg;
        bestCost = cost;
      }
    }
    if (!best) break;
    state.firewallPoints = D(state.firewallPoints).sub(bestCost);
    state.firewallUpgrades[best.id] = (state.firewallUpgrades[best.id] || 0) + 1;
    if (best.id === 'maxHp') state.firewallPlayerHp = D(state.firewallPlayerHp).add(30);
    bought = true;
  }
  return bought;
}

export function buyMaxRebootUpgrades(state) {
  let bought = false;
  for (let guard = 0; guard < 200; guard++) {
    let best = null;
    let bestCost = null;
    for (const upg of REBOOT_UPGRADES) {
      const lvl = state.rebootUpgrades[upg.id] || 0;
      if (lvl >= upg.maxLevel) continue;
      const cost = getRebootUpgradeCost(upg.id, lvl);
      if (D(state.rebootCycles).gte(cost) && (!bestCost || cost.lt(bestCost))) {
        best = upg;
        bestCost = cost;
      }
    }
    if (!best) break;
    state.rebootCycles = D(state.rebootCycles).sub(bestCost);
    state.rebootUpgrades[best.id] = (state.rebootUpgrades[best.id] || 0) + 1;
    bought = true;
  }
  return bought;
}
