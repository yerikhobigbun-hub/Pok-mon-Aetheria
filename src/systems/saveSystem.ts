import { POKEMON_SPECIES } from '../data/pokemon';
import { MAPS } from '../data/maps';
import type { PlayerAppearance, PokemonInstance, SaveDataV1 } from '../types';
import { MAX_LEVEL, MIN_LEVEL } from './progression';

export const SAVE_STORAGE_KEY = 'aetheria_save_v1';
export const SAVE_VERSION = 1 as const;

export function computeSaveChecksum(payload: Omit<SaveDataV1, 'checksum'>): string {
  const str = JSON.stringify(payload);
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function createNewGameState(playerName: string, appearance: PlayerAppearance): SaveDataV1 {
  const base: Omit<SaveDataV1, 'checksum'> = {
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
    playerName: playerName.trim() || 'Aether',
    appearance,
    currentMapId: 'player_bedroom',
    playerTileX: 3,
    playerTileY: 3,
    playerFacing: 'down',
    money: 1500,
    badges: [],
    party: [],
    pcBox: [],
    inventory: {
      potion: 3,
      super_potion: 1,
      pokeball: 5,
      greatball: 2,
      antidote: 2,
    },
    storyFlags: {
      prologueCompleted: true,
      starterChosen: false,
      ditoOpeningBattleDone: false,
      michaelRoute1BattleDone: false,
      alvaroRoute1EncounterDone: false,
      verdantGymDefeated: false,
      shatteredPlainsDone: false,
      dunecrestGymDefeated: false,
    },
    defeatedTrainers: [],
    pokedexSeen: [],
    pokedexCaught: [],
  };
  return {
    ...base,
    checksum: computeSaveChecksum(base),
  };
}

function isValidPokemon(p: unknown): p is PokemonInstance {
  if (!p || typeof p !== 'object') return false;
  const obj = p as Record<string, unknown>;
  if (typeof obj.uid !== 'string' || typeof obj.speciesId !== 'string') return false;
  if (!(obj.speciesId in POKEMON_SPECIES)) return false;
  if (typeof obj.level !== 'number' || obj.level < MIN_LEVEL || obj.level > MAX_LEVEL) return false;
  if (typeof obj.experience !== 'number' || obj.experience < 0) return false;
  if (typeof obj.maxHp !== 'number' || obj.maxHp <= 0) return false;
  if (typeof obj.currentHp !== 'number' || obj.currentHp < 0 || obj.currentHp > obj.maxHp) return false;
  if (!Array.isArray(obj.moves) || obj.moves.length === 0) return false;
  return true;
}

export function validateSaveData(raw: unknown): { valid: true; data: SaveDataV1 } | { valid: false; reason: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, reason: 'Save payload is not an object' };
  }
  const obj = raw as Record<string, unknown>;
  if (obj.version !== SAVE_VERSION) {
    return { valid: false, reason: `Unsupported save version: ${String(obj.version)}` };
  }
  if (typeof obj.playerName !== 'string' || obj.playerName.trim().length === 0) {
    return { valid: false, reason: 'Missing playerName' };
  }
  if (obj.appearance !== 'male' && obj.appearance !== 'female') {
    return { valid: false, reason: 'Invalid player appearance' };
  }
  if (typeof obj.currentMapId !== 'string' || !(obj.currentMapId in MAPS)) {
    return { valid: false, reason: `Unknown map id: ${String(obj.currentMapId)}` };
  }
  if (typeof obj.playerTileX !== 'number' || typeof obj.playerTileY !== 'number') {
    return { valid: false, reason: 'Invalid player coordinates' };
  }
  if (!Array.isArray(obj.party) || obj.party.length > 6 || !obj.party.every(isValidPokemon)) {
    return { valid: false, reason: 'Corrupted party data' };
  }
  if (!Array.isArray(obj.pcBox) || !obj.pcBox.every(isValidPokemon)) {
    return { valid: false, reason: 'Corrupted PC Box data' };
  }
  if (!obj.inventory || typeof obj.inventory !== 'object') {
    return { valid: false, reason: 'Missing inventory' };
  }
  if (!obj.storyFlags || typeof obj.storyFlags !== 'object') {
    return { valid: false, reason: 'Missing storyFlags' };
  }
  if (typeof obj.checksum !== 'string') {
    return { valid: false, reason: 'Missing integrity checksum' };
  }

  const { checksum, ...rest } = obj as unknown as SaveDataV1;
  const expected = computeSaveChecksum(rest);
  if (checksum !== expected) {
    return { valid: false, reason: 'Save checksum mismatch (possible corruption)' };
  }

  return { valid: true, data: obj as unknown as SaveDataV1 };
}

function getSafeLocalStorage(): Storage | undefined {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    return typeof localStorage !== 'undefined' ? localStorage : undefined;
  } catch {
    return undefined;
  }
}

export function saveGame(state: SaveDataV1, storage?: Storage): { ok: boolean; error?: string } {
  const store = storage ?? getSafeLocalStorage();
  if (!store) return { ok: false, error: 'Storage unavailable' };

  try {
    const { checksum: _old, ...rest } = state;
    const stamped: Omit<SaveDataV1, 'checksum'> = {
      ...rest,
      version: SAVE_VERSION,
      savedAt: new Date().toISOString(),
    };
    const finalPayload: SaveDataV1 = {
      ...stamped,
      checksum: computeSaveChecksum(stamped),
    };
    store.setItem(SAVE_STORAGE_KEY, JSON.stringify(finalPayload));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Unknown save error' };
  }
}

export function loadGame(storage?: Storage): { ok: true; data: SaveDataV1 } | { ok: false; reason: string } {
  const store = storage ?? getSafeLocalStorage();
  if (!store) return { ok: false, reason: 'Storage unavailable' };

  try {
    const raw = store.getItem(SAVE_STORAGE_KEY);
    if (!raw) return { ok: false, reason: 'No save data found' };
    const parsed = JSON.parse(raw) as unknown;
    const result = validateSaveData(parsed);
    if (!result.valid) {
      return { ok: false, reason: result.reason };
    }
    return { ok: true, data: result.data };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'Corrupted save JSON' };
  }
}

export function hasValidSave(storage?: Storage): boolean {
  return loadGame(storage).ok;
}

export function clearSave(storage?: Storage): void {
  const store = storage ?? getSafeLocalStorage();
  if (store) {
    try {
      store.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted iframes
    }
  }
}
