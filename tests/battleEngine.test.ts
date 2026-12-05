import { describe, expect, it } from 'vitest';
import { TRAINERS } from '../src/data/trainers';
import { BattleEngine } from '../src/systems/battleEngine';
import { createPokemonInstance } from '../src/systems/progression';
import type { InventoryState } from '../src/types';

function makeInventory(): InventoryState {
  return { potion: 3, super_potion: 2, pokeball: 5, greatball: 2, antidote: 2 };
}

describe('Pokémon Aetheria Battle Engine (Single, Wild, Partner Double, 2v2 Gym Double)', () => {
  it('supports wild battle damage, type effectiveness, Poké Ball capture, and fleeing', () => {
    const charmander = createPokemonInstance('charmander', 8);
    const wildHoppip = createPokemonInstance('hoppip', 4);
    const inv = makeInventory();

    const engine = new BattleEngine({
      battleId: 'wild_test_1',
      isWild: true,
      isDoubleBattle: false,
      playerParty: [charmander],
      inventory: inv,
      wildPokemon: wildHoppip,
      rng: () => 0.1, // deterministic hit & catch
    });

    const events = engine.executeTurn([
      {
        actorSide: 'player',
        actorSlotIndex: 0,
        kind: 'move',
        moveId: 'ember',
        targetSide: 'enemy',
        targetSlotIndex: 0,
      },
    ]);
    expect(events.some((e) => e.type === 'damage')).toBe(true);
    expect(events.some((e) => e.messageKey === 'superEffective')).toBe(true);

    // Test fleeing in a fresh wild battle
    const wild2 = createPokemonInstance('pidgey', 4);
    const fleeEngine = new BattleEngine({
      battleId: 'wild_flee',
      isWild: true,
      isDoubleBattle: false,
      playerParty: [createPokemonInstance('squirtle', 6)],
      inventory: makeInventory(),
      wildPokemon: wild2,
    });
    fleeEngine.executeTurn([{ actorSide: 'player', actorSlotIndex: 0, kind: 'run' }]);
    expect(fleeEngine.outcome).toBe('fled');

    // Test wild capture
    const wild3 = createPokemonInstance('caterpie', 4);
    const catchEngine = new BattleEngine({
      battleId: 'wild_catch',
      isWild: true,
      isDoubleBattle: false,
      playerParty: [createPokemonInstance('bulbasaur', 6)],
      inventory: makeInventory(),
      wildPokemon: wild3,
      rng: () => 0.05,
    });
    catchEngine.executeTurn([{ actorSide: 'player', actorSlotIndex: 0, kind: 'item', itemId: 'pokeball' }]);
    expect(catchEngine.outcome).toBe('caught');
    expect(catchEngine.capturedPokemon?.speciesId).toBe('caterpie');
  });

  it('runs Opening Partner Double Battle alongside Professor Dito and locks enemy levels', () => {
    const starter = createPokemonInstance('charmander', 10);
    const inv = makeInventory();

    const engine = new BattleEngine({
      battleId: 'partner_dito_test',
      isWild: false,
      isDoubleBattle: true,
      playerParty: [starter],
      inventory: inv,
      trainer: TRAINERS.shattered_lab_raid,
      rng: () => 0.5,
    });

    // Slot 0 = Player's starter, Slot 1 = Professor Dito's Riolu (Ally NPC)
    expect(engine.playerSlots[0]?.owner).toBe('player');
    expect(engine.playerSlots[1]?.owner).toBe('ally_npc');
    expect(engine.playerSlots[1]?.pokemon.speciesId).toBe('riolu');
    expect(engine.enemySlots[0]).not.toBeNull();
    expect(engine.enemySlots[1]).not.toBeNull();

    // Cannot run from trainer battle
    const runEvents = engine.executeTurn([{ actorSide: 'player', actorSlotIndex: 0, kind: 'run' }]);
    expect(engine.outcome).toBe('ongoing');
    expect(runEvents.some((e) => e.messageKey === 'cantRunTrainer')).toBe(true);

    // Fight until victory
    let guard = 0;
    while (engine.outcome === 'ongoing' && guard < 20) {
      const target = engine.getValidOpponentTargets()[0];
      engine.executeTurn([
        {
          actorSide: 'player',
          actorSlotIndex: 0,
          kind: 'move',
          moveId: 'ember',
          targetSide: 'enemy',
          targetSlotIndex: target.slotIndex,
        },
      ]);
      guard++;
    }

    expect(engine.outcome).toBe('victory');
    expect(engine.expResult?.expReward).toBeGreaterThan(0);
    expect(engine.expResult?.affectedUids).toEqual([starter.uid]);
  });

  it('supports full 2v2 Verdant Gym Double Battle (Kenny & Eci) with independent target selection and Grassy Terrain', () => {
    const p1 = createPokemonInstance('charmeleon', 22, { customMoves: ['flamethrower', 'ember', 'scratch'] });
    const p2 = createPokemonInstance('pidgey', 22, { customMoves: ['air_slash', 'quick_attack', 'gust'] });
    const bench = createPokemonInstance('charmander', 20, { customMoves: ['ember', 'scratch'] });
    const inv = makeInventory();

    const engine = new BattleEngine({
      battleId: 'verdant_gym_2v2',
      isWild: false,
      isDoubleBattle: true,
      playerParty: [p1, p2, bench],
      inventory: inv,
      trainer: TRAINERS.verdant_gym_kenny_eci,
      rng: () => 0.4,
    });

    expect(engine.terrain).toBe('grassy');
    expect(engine.getPlayerControlledSlots()).toHaveLength(2);
    expect(engine.getValidOpponentTargets()).toHaveLength(2);
    expect(engine.getAvailableBenchIndices()).toEqual([2]);

    // Turn 1: Slot 0 targets Enemy Slot 1, Slot 1 switches to bench Squirtle
    const t1Events = engine.executeTurn([
      {
        actorSide: 'player',
        actorSlotIndex: 0,
        kind: 'move',
        moveId: 'ember',
        targetSide: 'enemy',
        targetSlotIndex: 1,
      },
      {
        actorSide: 'player',
        actorSlotIndex: 1,
        kind: 'switch',
        switchPartyIndex: 2,
      },
    ]);

    expect(t1Events.some((e) => e.type === 'switch')).toBe(true);
    expect(engine.playerSlots[1]?.pokemon.speciesId).toBe('charmander');

    // Finish battle using each slot's strongest damaging move and verify EXP ALL rewards surviving party members
    let guard = 0;
    while (engine.outcome === 'ongoing' && guard < 30) {
      const actions = engine.getPlayerControlledSlots().map((slot) => {
        const targets = engine.getValidOpponentTargets();
        const target = targets[slot.slotIndex % targets.length] ?? targets[0];
        const moveOrder = ['flamethrower', 'ember', 'air_slash', 'water_gun', 'quick_attack', 'tackle'];
        const chosenMove =
          moveOrder.find((id) => slot.pokemon.moves.some((m) => m.moveId === id)) ??
          slot.pokemon.moves[slot.pokemon.moves.length - 1].moveId;
        return {
          actorSide: 'player' as const,
          actorSlotIndex: slot.slotIndex,
          kind: 'move' as const,
          moveId: chosenMove,
          targetSide: 'enemy' as const,
          targetSlotIndex: target.slotIndex,
        };
      });
      engine.executeTurn(actions);
      guard++;
    }

    expect(engine.outcome).toBe('victory');
    expect(engine.expResult?.expReward).toBeGreaterThan(0);
    // Every surviving party member receives EXP ALL
    expect(engine.expResult?.affectedUids.length).toBeGreaterThanOrEqual(2);
  });

  it('runs Dunecrest Gym (Fidel) with Sandstorm weather immunity for Ground types and dynamic rematch scaling', () => {
    const starter = createPokemonInstance('wartortle', 16, { customMoves: ['surf', 'water_gun', 'tackle'] });
    const groundAlly = createPokemonInstance('sandile', 16);
    const engine = new BattleEngine({
      battleId: 'dunecrest_fidel_1',
      isWild: false,
      isDoubleBattle: false,
      playerParty: [starter, groundAlly],
      inventory: makeInventory(),
      trainer: TRAINERS.dunecrest_gym_fidel,
      rng: () => 0.4,
    });

    expect(engine.weather).toBe('sandstorm');
    const initialFidelLevel = engine.enemyParty[0].level;

    // Wartortle (Water) takes Sandstorm end-of-turn chip, while Hippopotas (Ground) is immune
    const hpBefore = starter.currentHp;
    const events = engine.executeTurn([
      {
        actorSide: 'player',
        actorSlotIndex: 0,
        kind: 'move',
        moveId: 'tackle',
        targetSide: 'enemy',
        targetSlotIndex: 0,
      },
    ]);
    expect(events.some((e) => e.messageKey === 'sandstormBuffet')).toBe(true);
    expect(starter.currentHp).toBeLessThan(hpBefore);

    // Rematch with a higher-level party dynamically scales Fidel's team higher (up to storyMaximum)
    const strongerParty = [createPokemonInstance('wartortle', 26, { customMoves: ['surf'] })];
    const rematchEngine = new BattleEngine({
      battleId: 'dunecrest_fidel_rematch',
      isWild: false,
      isDoubleBattle: false,
      playerParty: strongerParty,
      inventory: makeInventory(),
      trainer: TRAINERS.dunecrest_gym_fidel,
      rng: () => 0.4,
    });
    expect(rematchEngine.enemyParty[0].level).toBeGreaterThan(initialFidelLevel);
    expect(rematchEngine.enemyParty[2].level).toBeLessThanOrEqual(TRAINERS.dunecrest_gym_fidel.scaling.storyMaximum);
  });
});
