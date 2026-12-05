import { describe, expect, it } from 'vitest';
import { TRAINERS } from '../src/data/trainers';
import {
  buildScaledTrainerTeam,
  computeDynamicTrainerLevel,
  createPokemonInstance,
  distributeExpAll,
  getExpForLevel,
  getMaxExpForGrowthRate,
  MAX_LEVEL,
} from '../src/systems/progression';
import type { GrowthRate } from '../src/types';

describe('Pokémon Aetheria Progression & EXP ALL System', () => {
  it('computes strictly monotonic classic EXP curves for all 6 growth rates up to Level 100', () => {
    const rates: GrowthRate[] = ['fast', 'medium_fast', 'medium_slow', 'slow', 'erratic', 'fluctuating'];
    for (const rate of rates) {
      let prev = -1;
      for (let lv = 1; lv <= 100; lv++) {
        const exp = getExpForLevel(rate, lv);
        expect(exp).toBeGreaterThanOrEqual(prev);
        prev = exp;
      }
      // Classic Gen III-V Lv. 100 exact endpoints
      if (rate === 'fast') expect(getExpForLevel(rate, 100)).toBe(800_000);
      if (rate === 'medium_fast') expect(getExpForLevel(rate, 100)).toBe(1_000_000);
      if (rate === 'medium_slow') expect(getExpForLevel(rate, 100)).toBe(1_059_860);
      if (rate === 'slow') expect(getExpForLevel(rate, 100)).toBe(1_250_000);
      if (rate === 'erratic') expect(getExpForLevel(rate, 100)).toBe(600_000);
      if (rate === 'fluctuating') expect(getExpForLevel(rate, 100)).toBe(1_640_000);
    }
  });

  it('enforces Level 100 hard cap and prevents level 101 or EXP overflow', () => {
    const charmander = createPokemonInstance('charmander', 99);
    const maxExp = getMaxExpForGrowthRate(charmander.growthRate);

    const res = distributeExpAll([charmander], 5_000_000, 'cap_test_1');
    expect(charmander.level).toBe(MAX_LEVEL);
    expect(charmander.level).not.toBe(101);
    expect(charmander.experience).toBe(maxExp);
    expect(res.levelUps[0]?.toLevel).toBe(100);

    // Further EXP at Lv 100 must never change level or overflow EXP
    const res2 = distributeExpAll([charmander], 99_999, 'cap_test_2');
    expect(charmander.level).toBe(100);
    expect(charmander.experience).toBe(maxExp);
    expect(res2.affectedUids).toHaveLength(0);
  });

  it('grants mandatory EXP ALL without splitting EXP among active party members, excluding fainted and Ally NPC', () => {
    const p1 = createPokemonInstance('charmander', 5);
    const p2 = createPokemonInstance('pidgey', 5);
    const fainted = createPokemonInstance('eevee', 5);
    fainted.currentHp = 0;
    fainted.isFainted = true;
    const allyNpc = createPokemonInstance('riolu', 6, { isAllyNpc: true });

    const before1 = p1.experience;
    const before2 = p2.experience;
    const beforeFainted = fainted.experience;
    const beforeAlly = allyNpc.experience;

    const reward = 150;
    const tokens = new Set<string>();
    const res = distributeExpAll([p1, p2, fainted, allyNpc], reward, 'battle_token_abc', tokens);

    // FULL 150 EXP to EACH eligible active Pokémon (never split to 75!)
    expect(p1.experience - before1).toBe(reward);
    expect(p2.experience - before2).toBe(reward);
    expect(fainted.experience).toBe(beforeFainted);
    expect(allyNpc.experience).toBe(beforeAlly);
    expect(res.affectedUids).toEqual([p1.uid, p2.uid]);

    // Duplicate award for same battle token must be rejected
    const dup = distributeExpAll([p1, p2], reward, 'battle_token_abc', tokens);
    expect(dup.duplicateSkipped).toBe(true);
    expect(p1.experience - before1).toBe(reward);
  });

  it('handles multi-level-up, move learning, and evolution cleanly', () => {
    const charmander = createPokemonInstance('charmander', 5);
    const expToLv17 = getExpForLevel(charmander.growthRate, 17) - charmander.experience;

    const res = distributeExpAll([charmander], expToLv17, 'evo_test');
    expect(charmander.level).toBe(17);
    expect(charmander.speciesId).toBe('charmeleon');
    expect(res.levelUps).toHaveLength(1);
    expect(res.levelUps[0].evolvedFrom).toBe('Charmander');
    expect(res.levelUps[0].evolvedInto).toBe('Charmeleon');
    expect(charmander.moves.some((m) => m.moveId === 'ember')).toBe(true);
  });

  it('calculates Dynamic Trainer Levels with area bounds and honors fixed-level trainer exceptions', () => {
    // Fixed-level opening ambush stays locked at baseLevel even if player has Lv 50 team
    const highParty = [createPokemonInstance('charmeleon', 50)];
    const fixedTeam = buildScaledTrainerTeam(TRAINERS.shattered_lab_raid, highParty);
    expect(fixedTeam[0].level).toBe(4);
    expect(fixedTeam[1].level).toBe(4);

    // Dynamic rival Michael scales smoothly up with party average, clamped to [storyMinimum..storyMaximum]
    const lowParty = [createPokemonInstance('charmander', 4)];
    const midParty = [createPokemonInstance('charmander', 10)];
    const veryHighParty = [createPokemonInstance('charmeleon', 40)];

    const michaelLow = buildScaledTrainerTeam(TRAINERS.rival_michael_route1, lowParty);
    const michaelMid = buildScaledTrainerTeam(TRAINERS.rival_michael_route1, midParty);
    const michaelCap = buildScaledTrainerTeam(TRAINERS.rival_michael_route1, veryHighParty);

    expect(michaelLow[0].level).toBeGreaterThanOrEqual(TRAINERS.rival_michael_route1.scaling.storyMinimum);
    expect(michaelMid[0].level).toBeGreaterThan(michaelLow[0].level);
    expect(michaelCap[0].level).toBe(TRAINERS.rival_michael_route1.scaling.storyMaximum);

    // Verify direct formula clamps cleanly
    expect(
      computeDynamicTrainerLevel(10, 100, {
        enabled: true,
        referencePartyAverage: 10,
        scalingFactor: 1.0,
        difficulty: 'boss',
        storyMinimum: 8,
        storyMaximum: 25,
      })
    ).toBe(25);
  });
});
