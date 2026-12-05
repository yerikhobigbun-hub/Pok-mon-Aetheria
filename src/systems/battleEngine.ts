import { getMove } from '../data/moves';
import { getSpecies } from '../data/pokemon';
import { getTypeEffectiveness } from '../data/typeChart';
import type {
  InventoryState,
  PokemonInstance,
  StatusCondition,
  TerrainType,
  TrainerData,
  WeatherType,
} from '../types';
import {
  buildScaledTrainerTeam,
  calculateBattleExpReward,
  createPokemonInstance,
  distributeExpAll,
  type ExpDistributionResult,
} from './progression';

export type BattleSide = 'player' | 'enemy';
export type BattleOutcome = 'ongoing' | 'victory' | 'defeat' | 'caught' | 'fled';

export interface StatStages {
  atk: number;
  def: number;
  spAtk: number;
  spDef: number;
  speed: number;
}

export interface BattleSlot {
  side: BattleSide;
  slotIndex: number; // 0 or 1
  pokemon: PokemonInstance;
  stages: StatStages;
  owner: 'player' | 'ally_npc' | 'enemy';
}

export interface BattleAction {
  actorSide: BattleSide;
  actorSlotIndex: number;
  kind: 'move' | 'switch' | 'item' | 'run';
  moveId?: string;
  targetSide?: BattleSide;
  targetSlotIndex?: number;
  switchPartyIndex?: number;
  itemId?: keyof InventoryState;
}

export interface BattleEventLog {
  type:
    | 'info'
    | 'move'
    | 'damage'
    | 'miss'
    | 'effectiveness'
    | 'crit'
    | 'status'
    | 'stat'
    | 'faint'
    | 'switch'
    | 'item'
    | 'capture'
    | 'terrain'
    | 'victory'
    | 'defeat'
    | 'fled';
  actorUid?: string;
  targetUid?: string;
  moveId?: string;
  damage?: number;
  effectiveness?: number;
  status?: StatusCondition;
  messageKey: string;
  vars?: Record<string, string | number>;
}

export interface BattleEngineConfig {
  battleId: string;
  isWild: boolean;
  isDoubleBattle: boolean;
  playerParty: PokemonInstance[];
  inventory: InventoryState;
  wildPokemon?: PokemonInstance;
  trainer?: TrainerData;
  terrain?: TerrainType;
  weather?: WeatherType;
  rng?: () => number;
}

function defaultStages(): StatStages {
  return { atk: 0, def: 0, spAtk: 0, spDef: 0, speed: 0 };
}

function stageMultiplier(stage: number): number {
  const s = Math.max(-6, Math.min(6, stage));
  return s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
}

/**
 * Pure, UI-independent Turn-Based Pokémon Battle Engine.
 * Supports Single Battles, Wild Battles & Captures, Partner Double Battles (Player + Professor Dito),
 * and 2v2 Trainer/Gym Double Battles (Kenny & Eci) with valid target selection & EXP ALL.
 */
export class BattleEngine {
  public readonly battleId: string;
  public readonly isWild: boolean;
  public readonly isDoubleBattle: boolean;
  public readonly trainer?: TrainerData;
  public readonly playerParty: PokemonInstance[];
  public readonly allyParty: PokemonInstance[] = [];
  public readonly enemyParty: PokemonInstance[];
  public readonly inventory: InventoryState;
  public terrain: TerrainType;
  public weather: WeatherType;
  public outcome: BattleOutcome = 'ongoing';
  public turnNumber = 0;
  public capturedPokemon?: PokemonInstance;
  public totalExpPool = 0;
  public expResult?: ExpDistributionResult;

  // Active slots (1 per side for single, up to 2 per side for double)
  public playerSlots: Array<BattleSlot | null> = [];
  public enemySlots: Array<BattleSlot | null> = [];

  private readonly rng: () => number;
  private readonly awardedTokens = new Set<string>();
  private readonly defeatedEnemyUids = new Set<string>();

  constructor(config: BattleEngineConfig) {
    this.battleId = config.battleId;
    this.isWild = config.isWild;
    this.isDoubleBattle = config.isDoubleBattle;
    this.trainer = config.trainer;
    this.playerParty = config.playerParty;
    this.inventory = config.inventory;
    this.terrain = config.terrain ?? config.trainer?.terrain ?? 'none';
    this.weather = config.weather ?? config.trainer?.weather ?? 'none';
    this.rng = config.rng ?? Math.random;

    // Build enemy team (levels locked for the entire encounter!)
    if (config.isWild && config.wildPokemon) {
      this.enemyParty = [config.wildPokemon];
    } else if (config.trainer) {
      this.enemyParty = buildScaledTrainerTeam(config.trainer, config.playerParty);
      if (config.trainer.allyTeam && config.trainer.allyTeam.length > 0) {
        for (let i = 0; i < config.trainer.allyTeam.length; i++) {
          const spec = config.trainer.allyTeam[i];
          this.allyParty.push(
            createPokemonInstance(spec.speciesId, spec.baseLevel, {
              customMoves: spec.moves,
              isAllyNpc: true,
              uid: `ally_${config.trainer.id}_${i}_${spec.speciesId}`,
            })
          );
        }
      }
    } else {
      this.enemyParty = [createPokemonInstance('pidgey', 4)];
    }

    this.initializeActiveSlots();
  }

  private initializeActiveSlots(): void {
    const alivePlayer = this.playerParty.filter((p) => !p.isFainted && p.currentHp > 0);
    const aliveEnemy = this.enemyParty.filter((p) => !p.isFainted && p.currentHp > 0);

    if (!this.isDoubleBattle) {
      this.playerSlots = [
        alivePlayer[0]
          ? { side: 'player', slotIndex: 0, pokemon: alivePlayer[0], stages: defaultStages(), owner: 'player' }
          : null,
      ];
      this.enemySlots = [
        aliveEnemy[0]
          ? { side: 'enemy', slotIndex: 0, pokemon: aliveEnemy[0], stages: defaultStages(), owner: 'enemy' }
          : null,
      ];
      return;
    }

    // Double battle: Slot 0 is player's lead. Slot 1 is either NPC Ally (e.g. Professor Dito's Riolu)
    // or Player's second healthy Pokémon!
    const slot0 = alivePlayer[0]
      ? ({ side: 'player', slotIndex: 0, pokemon: alivePlayer[0], stages: defaultStages(), owner: 'player' } as BattleSlot)
      : null;

    let slot1: BattleSlot | null = null;
    if (this.allyParty.length > 0 && !this.allyParty[0].isFainted) {
      slot1 = {
        side: 'player',
        slotIndex: 1,
        pokemon: this.allyParty[0],
        stages: defaultStages(),
        owner: 'ally_npc',
      };
    } else if (alivePlayer[1]) {
      slot1 = {
        side: 'player',
        slotIndex: 1,
        pokemon: alivePlayer[1],
        stages: defaultStages(),
        owner: 'player',
      };
    }

    this.playerSlots = [slot0, slot1];
    this.enemySlots = [
      aliveEnemy[0]
        ? { side: 'enemy', slotIndex: 0, pokemon: aliveEnemy[0], stages: defaultStages(), owner: 'enemy' }
        : null,
      aliveEnemy[1]
        ? { side: 'enemy', slotIndex: 1, pokemon: aliveEnemy[1], stages: defaultStages(), owner: 'enemy' }
        : null,
    ];
  }

  public getPlayerControlledSlots(): BattleSlot[] {
    return this.playerSlots.filter(
      (s): s is BattleSlot => s !== null && s.owner === 'player' && !s.pokemon.isFainted
    );
  }

  public getValidOpponentTargets(): BattleSlot[] {
    return this.enemySlots.filter((s): s is BattleSlot => s !== null && !s.pokemon.isFainted);
  }

  public getAvailableBenchIndices(): number[] {
    const activeUids = new Set(
      this.playerSlots.filter((s): s is BattleSlot => s !== null).map((s) => s.pokemon.uid)
    );
    const indices: number[] = [];
    for (let i = 0; i < this.playerParty.length; i++) {
      const p = this.playerParty[i];
      if (!p.isFainted && p.currentHp > 0 && !activeUids.has(p.uid)) {
        indices.push(i);
      }
    }
    return indices;
  }

  public isValidTarget(targetSide: BattleSide, targetSlotIndex: number): boolean {
    const slots = targetSide === 'enemy' ? this.enemySlots : this.playerSlots;
    const slot = slots[targetSlotIndex];
    return Boolean(slot && !slot.pokemon.isFainted && slot.pokemon.currentHp > 0);
  }

  /**
   * Resolve one complete turn given all player-controlled slot actions.
   * Automatically generates AI decisions for NPC Ally (e.g. Professor Dito) and Enemy slots.
   */
  public executeTurn(playerActions: BattleAction[]): BattleEventLog[] {
    if (this.outcome !== 'ongoing') return [];
    this.turnNumber += 1;
    const events: BattleEventLog[] = [];

    const allActions: BattleAction[] = [...playerActions];

    // Add AI action for Ally NPC slot (e.g. Professor Dito's Riolu)
    for (const slot of this.playerSlots) {
      if (slot && slot.owner === 'ally_npc' && !slot.pokemon.isFainted) {
        const aiAction = this.chooseAiAction(slot, 'enemy');
        if (aiAction) allActions.push(aiAction);
      }
    }

    // Add AI actions for Enemy slots
    for (const slot of this.enemySlots) {
      if (slot && !slot.pokemon.isFainted) {
        const aiAction = this.chooseAiAction(slot, 'player');
        if (aiAction) allActions.push(aiAction);
      }
    }

    // Sort actions: run/item/switch first, then move priority, then effective speed
    allActions.sort((a, b) => {
      const weight = (act: BattleAction) => {
        if (act.kind === 'run') return 100;
        if (act.kind === 'switch') return 90;
        if (act.kind === 'item') return 80;
        return getMove(act.moveId ?? 'tackle').priority;
      };
      const wa = weight(a);
      const wb = weight(b);
      if (wa !== wb) return wb - wa;

      const slotA = this.getSlot(a.actorSide, a.actorSlotIndex);
      const slotB = this.getSlot(b.actorSide, b.actorSlotIndex);
      const spdA = slotA ? this.getEffectiveSpeed(slotA) : 0;
      const spdB = slotB ? this.getEffectiveSpeed(slotB) : 0;
      if (spdA !== spdB) return spdB - spdA;
      return this.rng() < 0.5 ? -1 : 1;
    });

    for (const action of allActions) {
      if (this.outcome !== 'ongoing') break;
      this.resolveSingleAction(action, events);
      this.checkBattleEnd(events);
    }

    // End-of-turn status damage & terrain effects
    if (this.outcome === 'ongoing') {
      this.resolveEndOfTurn(events);
      this.checkBattleEnd(events);
    }

    return events;
  }

  private getSlot(side: BattleSide, slotIndex: number): BattleSlot | null {
    const arr = side === 'player' ? this.playerSlots : this.enemySlots;
    return arr[slotIndex] ?? null;
  }

  private getEffectiveSpeed(slot: BattleSlot): number {
    let spd = slot.pokemon.stats.speed * stageMultiplier(slot.stages.speed);
    if (slot.pokemon.status === 'paralysis') {
      spd *= 0.5;
    }
    return spd;
  }

  private chooseAiAction(actor: BattleSlot, opponentSide: BattleSide): BattleAction | null {
    const opponents = (opponentSide === 'enemy' ? this.enemySlots : this.playerSlots).filter(
      (s): s is BattleSlot => s !== null && !s.pokemon.isFainted
    );
    if (opponents.length === 0) return null;

    const target = opponents[Math.floor(this.rng() * opponents.length)];
    const usableMoves = actor.pokemon.moves.filter((m) => m.pp > 0);
    const chosen = usableMoves.length > 0 ? usableMoves[Math.floor(this.rng() * usableMoves.length)] : actor.pokemon.moves[0];

    return {
      actorSide: actor.side,
      actorSlotIndex: actor.slotIndex,
      kind: 'move',
      moveId: chosen?.moveId ?? 'tackle',
      targetSide: opponentSide,
      targetSlotIndex: target.slotIndex,
    };
  }

  private resolveSingleAction(action: BattleAction, events: BattleEventLog[]): void {
    const actor = this.getSlot(action.actorSide, action.actorSlotIndex);
    if (!actor || actor.pokemon.isFainted) return;

    if (action.kind === 'run') {
      if (!this.isWild) {
        events.push({ type: 'info', messageKey: 'cantRunTrainer' });
        return;
      }
      this.outcome = 'fled';
      events.push({ type: 'fled', messageKey: 'ranAwaySuccess' });
      return;
    }

    if (action.kind === 'switch') {
      if (action.actorSide !== 'player' || action.switchPartyIndex === undefined) return;
      const incoming = this.playerParty[action.switchPartyIndex];
      if (!incoming || incoming.isFainted) return;
      // Ensure incoming is not already active in another slot
      const alreadyActive = this.playerSlots.some((s) => s?.pokemon.uid === incoming.uid);
      if (alreadyActive) return;

      this.playerSlots[action.actorSlotIndex] = {
        side: 'player',
        slotIndex: action.actorSlotIndex,
        pokemon: incoming,
        stages: defaultStages(),
        owner: 'player',
      };
      events.push({
        type: 'switch',
        actorUid: incoming.uid,
        messageKey: 'switchedInMsg',
        vars: { species: getSpecies(incoming.speciesId).name },
      });
      return;
    }

    if (action.kind === 'item' && action.itemId) {
      this.resolveItemAction(actor, action.itemId, events);
      return;
    }

    if (action.kind === 'move') {
      this.resolveMoveAction(actor, action, events);
    }
  }

  private resolveItemAction(actor: BattleSlot, itemId: keyof InventoryState, events: BattleEventLog[]): void {
    if ((this.inventory[itemId] ?? 0) <= 0) return;

    if (itemId === 'pokeball' || itemId === 'greatball') {
      if (!this.isWild) {
        events.push({ type: 'info', messageKey: 'cantUseBallTrainer' });
        return;
      }
      const target = this.getValidOpponentTargets()[0];
      if (!target) return;

      this.inventory[itemId] -= 1;
      const ballName = itemId === 'greatball' ? 'Great Ball' : 'Poké Ball';
      events.push({ type: 'item', messageKey: 'pokeballThrown', vars: { ball: ballName } });

      const species = getSpecies(target.pokemon.speciesId);
      const ballBonus = itemId === 'greatball' ? 1.5 : 1.0;
      const hpFactor = (3 * target.pokemon.maxHp - 2 * target.pokemon.currentHp) / (3 * target.pokemon.maxHp);
      const statusBonus = target.pokemon.status !== 'none' ? 1.5 : 1.0;
      const catchChance = Math.min(0.95, Math.max(0.15, (species.catchRate / 255) * hpFactor * ballBonus * statusBonus));

      if (this.rng() <= catchChance) {
        this.capturedPokemon = target.pokemon;
        this.outcome = 'caught';
        events.push({
          type: 'capture',
          targetUid: target.pokemon.uid,
          messageKey: this.playerParty.length < 6 ? 'caughtSuccess' : 'caughtToPc',
          vars: { species: species.name },
        });
      } else {
        events.push({
          type: 'info',
          targetUid: target.pokemon.uid,
          messageKey: 'caughtFailed',
          vars: { species: species.name },
        });
      }
      return;
    }

    if (itemId === 'potion' || itemId === 'super_potion') {
      this.inventory[itemId] -= 1;
      const healAmount = itemId === 'super_potion' ? 50 : 20;
      actor.pokemon.currentHp = Math.min(actor.pokemon.maxHp, actor.pokemon.currentHp + healAmount);
      events.push({
        type: 'item',
        actorUid: actor.pokemon.uid,
        messageKey: 'usedPotionMsg',
        vars: {
          item: itemId === 'super_potion' ? 'Super Potion' : 'Potion',
          species: getSpecies(actor.pokemon.speciesId).name,
        },
      });
      return;
    }

    if (itemId === 'antidote') {
      this.inventory[itemId] -= 1;
      actor.pokemon.status = 'none';
      events.push({
        type: 'item',
        actorUid: actor.pokemon.uid,
        messageKey: 'usedPotionMsg',
        vars: {
          item: 'Antidote',
          species: getSpecies(actor.pokemon.speciesId).name,
        },
      });
    }
  }

  private resolveMoveAction(actor: BattleSlot, action: BattleAction, events: BattleEventLog[]): void {
    // Status impediments before acting
    if (actor.pokemon.status === 'paralysis' && this.rng() < 0.25) {
      events.push({
        type: 'status',
        actorUid: actor.pokemon.uid,
        status: 'paralysis',
        messageKey: 'attackMissed',
        vars: { user: getSpecies(actor.pokemon.speciesId).name },
      });
      return;
    }
    if (actor.pokemon.status === 'sleep') {
      if (this.rng() < 0.45) {
        actor.pokemon.status = 'none';
      } else {
        events.push({
          type: 'status',
          actorUid: actor.pokemon.uid,
          status: 'sleep',
          messageKey: 'attackMissed',
          vars: { user: getSpecies(actor.pokemon.speciesId).name },
        });
        return;
      }
    }
    if (actor.pokemon.status === 'freeze') {
      if (this.rng() < 0.25) {
        actor.pokemon.status = 'none';
      } else {
        events.push({
          type: 'status',
          actorUid: actor.pokemon.uid,
          status: 'freeze',
          messageKey: 'attackMissed',
          vars: { user: getSpecies(actor.pokemon.speciesId).name },
        });
        return;
      }
    }

    const move = getMove(action.moveId ?? actor.pokemon.moves[0]?.moveId ?? 'tackle');
    const slotMove = actor.pokemon.moves.find((m) => m.moveId === move.id);
    if (slotMove && slotMove.pp > 0) {
      slotMove.pp -= 1;
    }

    const userName = getSpecies(actor.pokemon.speciesId).name;
    events.push({
      type: 'move',
      actorUid: actor.pokemon.uid,
      moveId: move.id,
      messageKey: 'usedMove',
      vars: { user: userName, move: move.nameEn },
    });

    // Resolve targets
    const oppSide: BattleSide = actor.side === 'player' ? 'enemy' : 'player';
    const oppSlots = (oppSide === 'enemy' ? this.enemySlots : this.playerSlots).filter(
      (s): s is BattleSlot => s !== null && !s.pokemon.isFainted
    );

    let targets: BattleSlot[] = [];
    if (move.target === 'self') {
      targets = [actor];
    } else if (move.target === 'all_opponents') {
      targets = oppSlots;
    } else {
      const desiredSide = action.targetSide ?? oppSide;
      const desiredSlot = this.getSlot(desiredSide, action.targetSlotIndex ?? 0);
      if (desiredSlot && !desiredSlot.pokemon.isFainted) {
        targets = [desiredSlot];
      } else if (oppSlots.length > 0) {
        // Redirect to surviving opponent in double battles!
        targets = [oppSlots[0]];
      }
    }

    for (const target of targets) {
      if (target.pokemon.isFainted) continue;

      // Accuracy check
      if (move.accuracy > 0 && this.rng() * 100 > move.accuracy) {
        events.push({
          type: 'miss',
          actorUid: actor.pokemon.uid,
          targetUid: target.pokemon.uid,
          messageKey: 'attackMissed',
          vars: { user: userName },
        });
        continue;
      }

      if (move.category !== 'status' && move.power > 0) {
        const { damage, effectiveness, isCrit } = this.calculateDamage(actor, target, move.id, targets.length > 1);
        if (effectiveness === 0) {
          events.push({
            type: 'effectiveness',
            targetUid: target.pokemon.uid,
            effectiveness: 0,
            messageKey: 'noEffect',
            vars: { target: getSpecies(target.pokemon.speciesId).name },
          });
          continue;
        }

        target.pokemon.currentHp = Math.max(0, target.pokemon.currentHp - damage);
        events.push({
          type: 'damage',
          actorUid: actor.pokemon.uid,
          targetUid: target.pokemon.uid,
          moveId: move.id,
          damage,
          effectiveness,
          messageKey: 'usedMove',
          vars: { user: userName, move: move.nameEn },
        });

        if (isCrit) {
          events.push({ type: 'crit', targetUid: target.pokemon.uid, messageKey: 'criticalHit' });
        }
        if (effectiveness > 1) {
          events.push({
            type: 'effectiveness',
            targetUid: target.pokemon.uid,
            effectiveness,
            messageKey: 'superEffective',
          });
        } else if (effectiveness < 1) {
          events.push({
            type: 'effectiveness',
            targetUid: target.pokemon.uid,
            effectiveness,
            messageKey: 'notVeryEffective',
          });
        }

        if (move.drainRatio && damage > 0) {
          const heal = Math.max(1, Math.floor(damage * move.drainRatio));
          actor.pokemon.currentHp = Math.min(actor.pokemon.maxHp, actor.pokemon.currentHp + heal);
        }

        if (target.pokemon.currentHp <= 0) {
          this.handleFaint(target, events);
          continue;
        }
      }

      // Secondary status effect
      if (move.statusEffect && target.pokemon.status === 'none' && this.rng() <= move.statusEffect.chance) {
        target.pokemon.status = move.statusEffect.condition;
        events.push({
          type: 'status',
          targetUid: target.pokemon.uid,
          status: move.statusEffect.condition,
          messageKey: 'statusInflicted',
          vars: {
            target: getSpecies(target.pokemon.speciesId).name,
            status: move.statusEffect.condition,
          },
        });
      }

      // Stat stage change
      if (move.statChange && this.rng() <= move.statChange.chance) {
        const affected = move.statChange.target === 'self' ? actor : target;
        const stat = move.statChange.stat;
        affected.stages[stat] = Math.max(-6, Math.min(6, affected.stages[stat] + move.statChange.stages));
        events.push({
          type: 'stat',
          targetUid: affected.pokemon.uid,
          messageKey: 'statChanged',
          vars: {
            target: getSpecies(affected.pokemon.speciesId).name,
            stat: stat.toUpperCase(),
            dir: move.statChange.stages > 0 ? 'rose' : 'fell',
          },
        });
      }
    }
  }

  public calculateDamage(
    attacker: BattleSlot,
    defender: BattleSlot,
    moveId: string,
    isSpreadInDouble = false
  ): { damage: number; effectiveness: number; isCrit: boolean } {
    const move = getMove(moveId);
    const atkSpecies = getSpecies(attacker.pokemon.speciesId);
    const defSpecies = getSpecies(defender.pokemon.speciesId);

    const effectiveness = getTypeEffectiveness(move.type, defSpecies.types);
    if (effectiveness === 0) {
      return { damage: 0, effectiveness: 0, isCrit: false };
    }

    const isPhysical = move.category === 'physical';
    let atkStat = isPhysical
      ? attacker.pokemon.stats.atk * stageMultiplier(attacker.stages.atk)
      : attacker.pokemon.stats.spAtk * stageMultiplier(attacker.stages.spAtk);
    let defStat = isPhysical
      ? defender.pokemon.stats.def * stageMultiplier(defender.stages.def)
      : defender.pokemon.stats.spDef * stageMultiplier(defender.stages.spDef);

    // Classic Sandstorm rule: Rock-type Pokémon gain 1.5x SpDef in Sandstorm
    if (!isPhysical && this.weather === 'sandstorm' && defSpecies.types.includes('rock')) {
      defStat *= 1.5;
    }

    if (isPhysical && attacker.pokemon.status === 'burn') {
      atkStat *= 0.5;
    }

    const baseDamage =
      (((2 * attacker.pokemon.level) / 5 + 2) * move.power * (atkStat / Math.max(1, defStat))) / 50 + 2;

    const stab = atkSpecies.types.includes(move.type) ? 1.5 : 1.0;
    const isCrit = this.rng() < 0.0625;
    const critMult = isCrit ? 1.5 : 1.0;
    const spreadMult = isSpreadInDouble && this.isDoubleBattle ? 0.75 : 1.0;

    // Terrain & Weather modifiers
    let envMult = 1.0;
    if (this.terrain === 'grassy' && move.type === 'grass') envMult *= 1.3;
    if (this.terrain === 'electric' && move.type === 'electric') envMult *= 1.3;
    if (this.terrain === 'psychic' && move.type === 'psychic') envMult *= 1.3;
    if (this.weather === 'rain' && move.type === 'water') envMult *= 1.5;
    if (this.weather === 'rain' && move.type === 'fire') envMult *= 0.5;
    if (this.weather === 'sun' && move.type === 'fire') envMult *= 1.5;
    if (this.weather === 'sun' && move.type === 'water') envMult *= 0.5;

    const randomFactor = 0.85 + this.rng() * 0.15;
    const finalDamage = Math.max(
      1,
      Math.floor(baseDamage * stab * effectiveness * critMult * spreadMult * envMult * randomFactor)
    );

    return { damage: finalDamage, effectiveness, isCrit };
  }

  private handleFaint(slot: BattleSlot, events: BattleEventLog[]): void {
    slot.pokemon.currentHp = 0;
    slot.pokemon.isFainted = true;
    slot.pokemon.status = 'none';

    events.push({
      type: 'faint',
      targetUid: slot.pokemon.uid,
      messageKey: 'faintedMsg',
      vars: { name: getSpecies(slot.pokemon.speciesId).name },
    });

    if (slot.side === 'enemy') {
      if (!this.defeatedEnemyUids.has(slot.pokemon.uid)) {
        this.defeatedEnemyUids.add(slot.pokemon.uid);
        this.totalExpPool += calculateBattleExpReward(slot.pokemon, !this.isWild);
      }
      // Auto-replace enemy slot from remaining healthy bench
      this.autoReplaceSlot('enemy', slot.slotIndex, events);
    } else {
      // Auto-replace fainted ally/player slot if a healthy reserve exists
      this.autoReplaceSlot('player', slot.slotIndex, events);
    }
  }

  private autoReplaceSlot(side: BattleSide, slotIndex: number, events: BattleEventLog[]): void {
    if (side === 'enemy') {
      const activeUids = new Set(
        this.enemySlots.filter((s): s is BattleSlot => s !== null).map((s) => s.pokemon.uid)
      );
      const next = this.enemyParty.find((p) => !p.isFainted && p.currentHp > 0 && !activeUids.has(p.uid));
      if (next) {
        this.enemySlots[slotIndex] = {
          side: 'enemy',
          slotIndex,
          pokemon: next,
          stages: defaultStages(),
          owner: 'enemy',
        };
        events.push({
          type: 'switch',
          actorUid: next.uid,
          messageKey: 'switchedInMsg',
          vars: { species: getSpecies(next.speciesId).name },
        });
      } else {
        this.enemySlots[slotIndex] = null;
      }
      return;
    }

    const currentSlot = this.playerSlots[slotIndex];
    if (currentSlot?.owner === 'ally_npc') {
      const activeUids = new Set(
        this.playerSlots.filter((s): s is BattleSlot => s !== null).map((s) => s.pokemon.uid)
      );
      const nextAlly = this.allyParty.find((p) => !p.isFainted && !activeUids.has(p.uid));
      this.playerSlots[slotIndex] = nextAlly
        ? { side: 'player', slotIndex, pokemon: nextAlly, stages: defaultStages(), owner: 'ally_npc' }
        : null;
      return;
    }

    const bench = this.getAvailableBenchIndices();
    if (bench.length > 0) {
      const next = this.playerParty[bench[0]];
      this.playerSlots[slotIndex] = {
        side: 'player',
        slotIndex,
        pokemon: next,
        stages: defaultStages(),
        owner: 'player',
      };
      events.push({
        type: 'switch',
        actorUid: next.uid,
        messageKey: 'switchedInMsg',
        vars: { species: getSpecies(next.speciesId).name },
      });
    } else {
      this.playerSlots[slotIndex] = null;
    }
  }

  private resolveEndOfTurn(events: BattleEventLog[]): void {
    const allSlots = [...this.playerSlots, ...this.enemySlots].filter(
      (s): s is BattleSlot => s !== null && !s.pokemon.isFainted
    );

    if (this.terrain === 'grassy') {
      let healedAny = false;
      for (const s of allSlots) {
        if (s.pokemon.currentHp < s.pokemon.maxHp) {
          const heal = Math.max(1, Math.floor(s.pokemon.maxHp / 16));
          s.pokemon.currentHp = Math.min(s.pokemon.maxHp, s.pokemon.currentHp + heal);
          healedAny = true;
        }
      }
      if (healedAny) {
        events.push({ type: 'terrain', messageKey: 'terrainActive' });
      }
    }

    if (this.weather === 'sandstorm') {
      let buffetedAny = false;
      for (const s of allSlots) {
        if (s.pokemon.isFainted) continue;
        const sp = getSpecies(s.pokemon.speciesId);
        const immune =
          sp.types.includes('rock') || sp.types.includes('ground') || sp.types.includes('steel');
        if (!immune) {
          const chip = Math.max(1, Math.floor(s.pokemon.maxHp / 16));
          s.pokemon.currentHp = Math.max(0, s.pokemon.currentHp - chip);
          buffetedAny = true;
          if (s.pokemon.currentHp <= 0) {
            this.handleFaint(s, events);
          }
        }
      }
      if (buffetedAny) {
        events.push({ type: 'terrain', messageKey: 'sandstormBuffet' });
      }
    }

    for (const s of allSlots) {
      if (s.pokemon.status === 'burn' || s.pokemon.status === 'poison') {
        const dot = Math.max(1, Math.floor(s.pokemon.maxHp / 8));
        s.pokemon.currentHp = Math.max(0, s.pokemon.currentHp - dot);
        if (s.pokemon.currentHp <= 0) {
          this.handleFaint(s, events);
        }
      }
    }
  }

  private checkBattleEnd(events: BattleEventLog[]): void {
    if (this.outcome !== 'ongoing') return;

    const enemyAlive = this.enemyParty.some((p) => !p.isFainted && p.currentHp > 0);
    const playerAlive = this.playerParty.some((p) => !p.isFainted && p.currentHp > 0);

    if (!enemyAlive) {
      this.outcome = 'victory';
      // Award EXP ALL once per battleId (protected against duplicates!)
      this.expResult = distributeExpAll(
        this.playerParty,
        this.totalExpPool,
        `${this.battleId}_victory`,
        this.awardedTokens
      );
      events.push({
        type: 'victory',
        messageKey: 'expAllAwardMsg',
        vars: { exp: this.expResult.expReward },
      });
    } else if (!playerAlive) {
      this.outcome = 'defeat';
      events.push({ type: 'defeat', messageKey: 'battleLostTitle' });
    }
  }
}
