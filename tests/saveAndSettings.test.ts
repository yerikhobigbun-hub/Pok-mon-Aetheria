import { describe, expect, it } from 'vitest';
import { EN_STRINGS } from '../src/i18n/en';
import { ID_STRINGS } from '../src/i18n/id';
import { getLanguage, setLanguage, t } from '../src/i18n/i18n';
import { ALL_BUNDLED_BGM, BUNDLED_BW_TRACKS, FANMADE_TRACKS } from '../src/data/musicRegistry';
import { createPokemonInstance } from '../src/systems/progression';
import {
  clearSave,
  createNewGameState,
  loadGame,
  saveGame,
  SAVE_STORAGE_KEY,
} from '../src/systems/saveSystem';
import {
  canToggleSettingsOpen,
  loadSettings,
  markSettingsClosed,
  resetSettingsGuardForTests,
  updateSettings,
} from '../src/systems/settings';

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  public get length(): number {
    return this.map.size;
  }
  public clear(): void {
    this.map.clear();
  }
  public getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  public key(index: number): string | null {
    return Array.from(this.map.keys())[index] ?? null;
  }
  public removeItem(key: string): void {
    this.map.delete(key);
  }
  public setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
}

describe('Save System, Settings, Localization & Audio Registry Integrity', () => {
  it('saves, loads, and validates versioned game state and rejects tampered/corrupted saves', () => {
    const store = new MemoryStorage();
    const state = createNewGameState('Raka', 'male');
    state.party.push(createPokemonInstance('charmander', 7));
    state.storyFlags.starterChosen = true;

    expect(saveGame(state, store).ok).toBe(true);
    const loaded = loadGame(store);
    expect(loaded.ok).toBe(true);
    if (loaded.ok) {
      expect(loaded.data.playerName).toBe('Raka');
      expect(loaded.data.party).toHaveLength(1);
      expect(loaded.data.party[0].speciesId).toBe('charmander');
    }

    // Tamper with money without recalculating checksum -> MUST fail validation
    const raw = JSON.parse(store.getItem(SAVE_STORAGE_KEY)!);
    raw.money = 9999999;
    store.setItem(SAVE_STORAGE_KEY, JSON.stringify(raw));
    const tampered = loadGame(store);
    expect(tampered.ok).toBe(false);

    // Corrupted JSON -> MUST fail cleanly without throwing
    store.setItem(SAVE_STORAGE_KEY, '{not-valid-json');
    expect(loadGame(store).ok).toBe(false);

    clearSave(store);
    expect(loadGame(store).ok).toBe(false);
  });

  it('persists settings, defaults to Indonesian, switches language cleanly, and guards Esc/X close-reopen race', () => {
    const store = new MemoryStorage();
    const initial = loadSettings(store);
    expect(initial.language).toBe('id');
    expect(getLanguage()).toBe('id');
    expect(t('newGame')).toBe('Permainan Baru');

    updateSettings({ language: 'en', musicVolume: 0.4, sfxVolume: 0.9, soundEnabled: false }, store);
    expect(getLanguage()).toBe('en');
    expect(t('newGame')).toBe('New Game');

    const reloaded = loadSettings(store);
    expect(reloaded.language).toBe('en');
    expect(reloaded.musicVolume).toBe(0.4);
    expect(reloaded.soundEnabled).toBe(false);

    // Restore Indonesian default
    setLanguage('id');

    // Esc/X reopen cooldown race guard
    resetSettingsGuardForTests();
    expect(canToggleSettingsOpen(1000)).toBe(true);
    markSettingsClosed(1000);
    expect(canToggleSettingsOpen(1050)).toBe(false);
    expect(canToggleSettingsOpen(1300)).toBe(true);
  });

  it('has 100% key parity between Indonesian and English translation tables', () => {
    const idKeys = Object.keys(ID_STRINGS).sort();
    const enKeys = Object.keys(EN_STRINGS).sort();
    expect(enKeys).toEqual(idKeys);
    for (const k of idKeys) {
      expect((ID_STRINGS as Record<string, string>)[k].length).toBeGreaterThan(0);
      expect((EN_STRINGS as Record<string, string>)[k].length).toBeGreaterThan(0);
    }
  });

  it('registers all 13 fan-made tracks & 13 bundled B&W tracks and keeps Steel track explicitly marked unresolved', () => {
    expect(FANMADE_TRACKS).toHaveLength(13);
    expect(BUNDLED_BW_TRACKS).toHaveLength(13);
    expect(ALL_BUNDLED_BGM).toHaveLength(26);

    const steelTrack = FANMADE_TRACKS.find((tr) => tr.id === 'fan_vs_steel_gym_proposed');
    expect(steelTrack?.status).toBe('proposed_pending_creator_approval');

    const townTrack = BUNDLED_BW_TRACKS.find((tr) => tr.id === 'bw_nuvema_town');
    expect(townTrack?.status).toBe('placeholder');
  });
});
