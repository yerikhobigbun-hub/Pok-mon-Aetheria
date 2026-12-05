import { detectDeviceLanguage, setLanguage } from '../i18n/i18n';
import type { GameSettings, LanguageCode } from '../types';

export const SETTINGS_STORAGE_KEY = 'aetheria_settings_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  language: 'id',
  musicVolume: 0.65,
  sfxVolume: 0.8,
  soundEnabled: true,
};

let currentSettings: GameSettings = { ...DEFAULT_SETTINGS };
const listeners = new Set<(settings: GameSettings) => void>();

// Esc / X race-condition guard: prevents immediate reopen right after closing Settings overlay
let lastClosedAtMs = 0;
const REOPEN_GUARD_MS = 220;

export function markSettingsClosed(nowMs: number = Date.now()): void {
  lastClosedAtMs = nowMs;
}

export function canToggleSettingsOpen(nowMs: number = Date.now()): boolean {
  return nowMs - lastClosedAtMs >= REOPEN_GUARD_MS;
}

export function resetSettingsGuardForTests(): void {
  lastClosedAtMs = 0;
}

function clampVolume(v: unknown, fallback: number): number {
  if (typeof v !== 'number' || Number.isNaN(v)) return fallback;
  return Math.max(0, Math.min(1, Math.round(v * 100) / 100));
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

export function loadSettings(storage?: Storage): GameSettings {
  const store = storage ?? getSafeLocalStorage();
  const detected: LanguageCode = detectDeviceLanguage();
  const base: GameSettings = { ...DEFAULT_SETTINGS, language: detected };

  if (!store) {
    currentSettings = base;
    setLanguage(base.language);
    return { ...currentSettings };
  }

  try {
    const raw = store.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      currentSettings = base;
      setLanguage(base.language);
      return { ...currentSettings };
    }
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const lang: LanguageCode = parsed.language === 'en' || parsed.language === 'id' ? parsed.language : detected;
    currentSettings = {
      language: lang,
      musicVolume: clampVolume(parsed.musicVolume, DEFAULT_SETTINGS.musicVolume),
      sfxVolume: clampVolume(parsed.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
    };
  } catch {
    currentSettings = base;
  }

  setLanguage(currentSettings.language);
  return { ...currentSettings };
}

export function getSettings(): GameSettings {
  return { ...currentSettings };
}

export function updateSettings(patch: Partial<GameSettings>, storage?: Storage): GameSettings {
  const next: GameSettings = {
    language: patch.language === 'en' || patch.language === 'id' ? patch.language : currentSettings.language,
    musicVolume:
      patch.musicVolume !== undefined
        ? clampVolume(patch.musicVolume, currentSettings.musicVolume)
        : currentSettings.musicVolume,
    sfxVolume:
      patch.sfxVolume !== undefined
        ? clampVolume(patch.sfxVolume, currentSettings.sfxVolume)
        : currentSettings.sfxVolume,
    soundEnabled:
      typeof patch.soundEnabled === 'boolean' ? patch.soundEnabled : currentSettings.soundEnabled,
  };

  currentSettings = next;
  setLanguage(next.language);

  const store = storage ?? getSafeLocalStorage();
  if (store) {
    try {
      store.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues safely
    }
  }

  for (const fn of listeners) {
    fn({ ...next });
  }
  return { ...next };
}

export function onSettingsChange(fn: (settings: GameSettings) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
