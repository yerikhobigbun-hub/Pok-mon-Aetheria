import { describe, expect, it } from 'vitest';
import { FAST_TRAVEL_DESTINATIONS } from '../src/data/leagueMaps';
import { MAPS } from '../src/data/maps';
import { POKEMON_SPECIES } from '../src/data/pokemon';
import { TRAINERS } from '../src/data/trainers';
import { BattleEngine } from '../src/systems/battleEngine';
import { createPokemonInstance } from '../src/systems/progression';
import type { InventoryState } from '../src/types';

function inv(): InventoryState {
  return { potion: 5, super_potion: 5, pokeball: 5, greatball: 5, antidote: 5 };
}

describe('Complete 8 Gyms, Elite Four (Pieter, Rico, Yerikho, Esther), Champion & Rayquaza', () => {
  it('defines all 8 canonical Gyms with distinct Badges and playable battle initialization', () => {
    const gymIds = [
      'verdant_gym_kenny_eci',
      'dunecrest_gym_fidel',
      'solaris_gym_william',
      'coralbay_gym_arel',
      'nocturne_gym_dion',
      'frostpeak_gym_fidel',
      'hanamori_gym_cessa',
      'kingsguard_gym_levin',
    ];

    const badges = new Set<string>();
    const testParty = [
      createPokemonInstance('charizard', 50),
      createPokemonInstance('dragonite', 50),
    ];

    for (const id of gymIds) {
      const trainer = TRAINERS[id];
      expect(trainer, `Missing Gym trainer ${id}`).toBeDefined();
      expect(trainer.badgeId).toBeTruthy();
      badges.add(trainer.badgeId!);

      const engine = new BattleEngine({
        battleId: `test_${id}`,
        isWild: false,
        isDoubleBattle: trainer.isDoubleBattle,
        playerParty: testParty.map((p) => ({ ...p, moves: [...p.moves] })),
        inventory: inv(),
        trainer,
        rng: () => 0.4,
      });
      expect(engine.enemyParty.length).toBeGreaterThanOrEqual(3);
      expect(engine.enemySlots[0]).not.toBeNull();
    }

    expect(badges.size).toBe(8);
  });

  it('preserves exact original Elite Four names (Pieter, Rico, Yerikho, Esther) + Champion + Rayquaza', () => {
    expect(TRAINERS.e4_pieter.name).toBe('Pieter');
    expect(TRAINERS.e4_rico.name).toBe('Rico');
    expect(TRAINERS.e4_yerikho.name).toBe('Yerikho');
    expect(TRAINERS.e4_esther.name).toBe('Esther');
    expect(TRAINERS.aetheria_champion.team.length).toBe(4);
    expect(POKEMON_SPECIES.rayquaza).toBeDefined();
    expect(MAPS.skybound_pillar).toBeDefined();
    expect(MAPS.aetheria_league).toBeDefined();
  });

  it('validates every warp and Fast Travel destination points to an existing in-bounds map tile', () => {
    for (const map of Object.values(MAPS)) {
      expect(map.rows.length).toBe(map.height);
      for (const row of map.rows) {
        expect(row.length).toBe(map.width);
      }
      for (const w of map.warps) {
        const dest = MAPS[w.targetMapId];
        expect(dest, `Broken warp from ${map.id} -> ${w.targetMapId}`).toBeDefined();
        expect(w.targetX).toBeGreaterThanOrEqual(0);
        expect(w.targetX).toBeLessThan(dest.width);
        expect(w.targetY).toBeGreaterThanOrEqual(0);
        expect(w.targetY).toBeLessThan(dest.height);
      }
    }

    expect(FAST_TRAVEL_DESTINATIONS.length).toBe(10);
    for (const dest of FAST_TRAVEL_DESTINATIONS) {
      const m = MAPS[dest.mapId];
      expect(m).toBeDefined();
      expect(dest.x).toBeGreaterThanOrEqual(0);
      expect(dest.x).toBeLessThan(m.width);
      expect(dest.y).toBeGreaterThanOrEqual(0);
      expect(dest.y).toBeLessThan(m.height);
    }
  });
});
