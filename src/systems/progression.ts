import { getMove } from '../data/moves';
import { getSpecies } from '../data/pokemon';
import type {
  BaseStats,
  GrowthRate,
  MoveSlot,
  PokemonInstance,
  TrainerData,
  TrainerDifficulty,
} from '../types';

export const MIN_LEVEL = 1;
export const MAX_LEVEL = 100;

export const DIFFICULTY_MODIFIERS: Record<TrainerDifficulty, number> = {
  easy: -3,
  normal: 0,
  strong: 2,
  rival: 1,
  gym: 1,
  boss: 2,
};

/**
 * Classic Pokémon cumulative EXP curve formulas (Gen III–V standard)
 * Returns cumulative EXP required to reach `targetLevel` (clamped 1..100).
 */
export function getExpForLevel(growthRate: GrowthRate, targetLevel: number): number {
  const n = Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, Math.floor(targetLevel)));
  if (n <= 1) return 0;

  switch (growthRate) {
    case 'fast':
      return Math.floor((4 * n * n * n) / 5);

    case 'medium_fast':
      return n * n * n;

    case 'medium_slow': {
      const val = Math.floor((6 / 5) * n * n * n - 15 * n * n + 100 * n - 140);
      return Math.max(0, val);
    }

    case 'slow':
      return Math.floor((5 * n * n * n) / 4);

    case 'erratic': {
      if (n < 50) return Math.floor((n * n * n * (100 - n)) / 50);
      if (n < 68) return Math.floor((n * n * n * (150 - n)) / 100);
      if (n < 98) return Math.floor((n * n * n * Math.floor((1911 - 10 * n) / 3)) / 500);
      return Math.floor((n * n * n * (160 - n)) / 100);
    }

    case 'fluctuating': {
      if (n < 15) return Math.floor((n * n * n * (Math.floor((n + 1) / 3) + 24)) / 50);
      if (n < 36) return Math.floor((n * n * n * (n + 14)) / 50);
      return Math.floor((n * n * n * (Math.floor(n / 2) + 32)) / 50);
    }
  }
}

export function getMaxExpForGrowthRate(growthRate: GrowthRate): number {
  return getExpForLevel(growthRate, MAX_LEVEL);
}

/**
 * Classic Gen III–V stat calculation (using standard IV=15 baseline for deterministic clarity).
 */
export function calculateStats(base: BaseStats, level: number, iv = 15): BaseStats {
  const lv = Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, Math.floor(level)));
  const hp = Math.floor(((2 * base.hp + iv) * lv) / 100) + lv + 10;
  const calc = (stat: number) => Math.floor(((2 * stat + iv) * lv) / 100) + 5;
  return {
    hp,
    atk: calc(base.atk),
    def: calc(base.def),
    spAtk: calc(base.spAtk),
    spDef: calc(base.spDef),
    speed: calc(base.speed),
  };
}

let uidCounter = 1;
export function createPokemonInstance(
  speciesId: string,
  level: number,
  options?: { customMoves?: string[]; isAllyNpc?: boolean; uid?: string }
): PokemonInstance {
  const species = getSpecies(speciesId);
  const clampedLevel = Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, Math.floor(level)));
  const stats = calculateStats(species.baseStats, clampedLevel);
  const exp = getExpForLevel(species.growthRate, clampedLevel);

  let moveIds: string[];
  if (options?.customMoves && options.customMoves.length > 0) {
    moveIds = options.customMoves.slice(0, 4);
  } else {
    const learned = species.learnset
      .filter((entry) => entry.level <= clampedLevel)
      .map((entry) => entry.moveId);
    // Keep up to the latest 4 unique moves
    const unique = Array.from(new Set(learned));
    moveIds = unique.slice(-4);
    if (moveIds.length === 0) moveIds = ['tackle'];
  }

  const moves: MoveSlot[] = moveIds.map((moveId) => {
    const m = getMove(moveId);
    return { moveId: m.id, pp: m.maxPp, maxPp: m.maxPp };
  });

  return {
    uid: options?.uid ?? `pkmn_${species.id}_${Date.now()}_${uidCounter++}`,
    speciesId: species.id,
    level: clampedLevel,
    experience: exp,
    growthRate: species.growthRate,
    maxHp: stats.hp,
    currentHp: stats.hp,
    stats,
    moves,
    status: 'none',
    isFainted: false,
    isAllyNpc: options?.isAllyNpc ?? false,
  };
}

export function recalculatePokemonStats(pokemon: PokemonInstance): void {
  const species = getSpecies(pokemon.speciesId);
  const oldMax = pokemon.maxHp;
  const newStats = calculateStats(species.baseStats, pokemon.level);
  pokemon.stats = newStats;
  pokemon.maxHp = newStats.hp;
  if (!pokemon.isFainted) {
    const hpDiff = Math.max(0, newStats.hp - oldMax);
    pokemon.currentHp = Math.min(newStats.hp, Math.max(1, pokemon.currentHp + hpDiff));
  } else {
    pokemon.currentHp = 0;
  }
}

export function calculateBattleExpReward(defeated: PokemonInstance, isTrainerBattle: boolean): number {
  const species = getSpecies(defeated.speciesId);
  const trainerBonus = isTrainerBattle ? 1.5 : 1.0;
  return Math.max(12, Math.floor((species.baseExpYield * defeated.level * trainerBonus) / 5));
}

export interface LevelUpEvent {
  uid: string;
  speciesName: string;
  fromLevel: number;
  toLevel: number;
  learnedMoves: string[];
  evolvedFrom?: string;
  evolvedInto?: string;
}

export interface ExpDistributionResult {
  battleRewardToken: string;
  duplicateSkipped: boolean;
  expReward: number;
  affectedUids: string[];
  levelUps: LevelUpEvent[];
}

/**
 * EXP ALL — Mandatory Pokémon Aetheria rule:
 * - Every eligible non-fainted active party Pokémon below Lv. 100 receives the FULL `expReward` (never divided!).
 * - Fainted Pokémon, Ally NPC guest Pokémon, and PC Pokémon do NOT receive EXP.
 * - Level NEVER exceeds 100 and EXP never overflows Lv. 100 threshold.
 * - Duplicate EXP rewards for the same `battleRewardToken` are rejected via `awardedTokens`.
 */
export function distributeExpAll(
  party: PokemonInstance[],
  expReward: number,
  battleRewardToken: string,
  awardedTokens?: Set<string>
): ExpDistributionResult {
  const safeReward = Math.max(0, Math.floor(expReward));
  if (awardedTokens && awardedTokens.has(battleRewardToken)) {
    return {
      battleRewardToken,
      duplicateSkipped: true,
      expReward: 0,
      affectedUids: [],
      levelUps: [],
    };
  }

  if (awardedTokens) {
    awardedTokens.add(battleRewardToken);
  }

  const affectedUids: string[] = [];
  const levelUps: LevelUpEvent[] = [];

  for (const pokemon of party) {
    if (pokemon.isFainted || pokemon.currentHp <= 0 || pokemon.isAllyNpc) {
      continue;
    }

    const maxExp = getMaxExpForGrowthRate(pokemon.growthRate);
    if (pokemon.level >= MAX_LEVEL) {
      pokemon.level = MAX_LEVEL;
      pokemon.experience = Math.min(pokemon.experience, maxExp);
      continue;
    }

    if (safeReward <= 0) continue;

    const startLevel = pokemon.level;
    const startSpeciesName = getSpecies(pokemon.speciesId).name;
    pokemon.experience = Math.min(maxExp, pokemon.experience + safeReward);
    affectedUids.push(pokemon.uid);

    const learnedMoves: string[] = [];
    let evolvedFrom: string | undefined;
    let evolvedInto: string | undefined;

    // Sequential multi-level processing stopping strictly at MAX_LEVEL (100)
    while (
      pokemon.level < MAX_LEVEL &&
      pokemon.experience >= getExpForLevel(pokemon.growthRate, pokemon.level + 1)
    ) {
      pokemon.level += 1;
      recalculatePokemonStats(pokemon);

      // Learnset check for exact reached level (no duplicate learn events)
      const curSpecies = getSpecies(pokemon.speciesId);
      for (const entry of curSpecies.learnset) {
        if (entry.level === pokemon.level) {
          const alreadyHas = pokemon.moves.some((m) => m.moveId === entry.moveId);
          if (!alreadyHas) {
            const moveData = getMove(entry.moveId);
            const newSlot: MoveSlot = { moveId: moveData.id, pp: moveData.maxPp, maxPp: moveData.maxPp };
            if (pokemon.moves.length < 4) {
              pokemon.moves.push(newSlot);
            } else {
              // Replace oldest move cleanly in vertical slice
              pokemon.moves.shift();
              pokemon.moves.push(newSlot);
            }
            learnedMoves.push(moveData.id);
          }
        }
      }

      // Evolution check (preserves level & EXP, recalculates stats, checks new species learnset)
      const evo = curSpecies.evolution;
      if (evo && pokemon.level >= evo.level) {
        evolvedFrom = evolvedFrom ?? curSpecies.name;
        pokemon.speciesId = evo.intoSpeciesId;
        const nextSpecies = getSpecies(evo.intoSpeciesId);
        evolvedInto = nextSpecies.name;
        recalculatePokemonStats(pokemon);
      }
    }

    // Clamp experience strictly at Lv. 100 cap
    if (pokemon.level >= MAX_LEVEL) {
      pokemon.level = MAX_LEVEL;
      pokemon.experience = Math.min(pokemon.experience, maxExp);
    }

    if (pokemon.level > startLevel) {
      levelUps.push({
        uid: pokemon.uid,
        speciesName: evolvedInto ?? startSpeciesName,
        fromLevel: startLevel,
        toLevel: pokemon.level,
        learnedMoves,
        evolvedFrom,
        evolvedInto,
      });
    }
  }

  return {
    battleRewardToken,
    duplicateSkipped: false,
    expReward: safeReward,
    affectedUids,
    levelUps,
  };
}

/**
 * Average level of active, non-fainted player party members.
 */
export function getActivePartyAverageLevel(party: PokemonInstance[]): number {
  const eligible = party.filter((p) => !p.isFainted && p.currentHp > 0 && !p.isAllyNpc);
  const source = eligible.length > 0 ? eligible : party.filter((p) => !p.isAllyNpc);
  if (source.length === 0) return 5;
  const total = source.reduce((acc, p) => acc + p.level, 0);
  return total / source.length;
}

/**
 * Dynamic Trainer Level formula from Master Spec & Pokemon_Aetheria_Sistem_Level_v1.0.pdf:
 *
 *   dynamicLevel = clamp(
 *     baseLevel + round((playerPartyAverage - referencePartyAverage) * scalingFactor) + difficultyModifier,
 *     storyMinimum,
 *     storyMaximum
 *   )
 *
 * Fixed-level trainers keep their exact configured `baseLevel` (clamped 1..100).
 * Levels are computed ONCE when the battle starts and locked for the entire encounter.
 */
export function computeDynamicTrainerLevel(
  baseLevel: number,
  playerPartyAverage: number,
  scaling: TrainerData['scaling']
): number {
  if (!scaling.enabled || scaling.fixedLevel) {
    return Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, Math.floor(baseLevel)));
  }

  const diffMod = DIFFICULTY_MODIFIERS[scaling.difficulty] ?? 0;
  const delta = Math.round((playerPartyAverage - scaling.referencePartyAverage) * scaling.scalingFactor);
  const raw = baseLevel + delta + diffMod;
  const minBound = Math.max(MIN_LEVEL, scaling.storyMinimum);
  const maxBound = Math.min(MAX_LEVEL, scaling.storyMaximum);
  return Math.max(minBound, Math.min(maxBound, raw));
}

export function buildScaledTrainerTeam(
  trainer: TrainerData,
  playerParty: PokemonInstance[]
): PokemonInstance[] {
  const avg = getActivePartyAverageLevel(playerParty);
  return trainer.team.map((spec, idx) => {
    const level = computeDynamicTrainerLevel(spec.baseLevel, avg, trainer.scaling);
    return createPokemonInstance(spec.speciesId, level, {
      customMoves: spec.moves,
      uid: `trainer_${trainer.id}_${idx}_${spec.speciesId}`,
    });
  });
}

export function healParty(party: PokemonInstance[]): void {
  for (const p of party) {
    p.currentHp = p.maxHp;
    p.isFainted = false;
    p.status = 'none';
    for (const m of p.moves) {
      m.pp = m.maxPp;
    }
  }
}
