import type { LanguageCode } from '../types';
import { ID_STRINGS, type TranslationKey } from './id';
import { EN_STRINGS } from './en';

const TABLES: Record<LanguageCode, Record<TranslationKey, string>> = {
  id: ID_STRINGS,
  en: EN_STRINGS,
};

let currentLanguage: LanguageCode = 'id';
const listeners = new Set<(lang: LanguageCode) => void>();

export function detectDeviceLanguage(): LanguageCode {
  // Default to Indonesian per Part 6 canon ("All player-facing dialogue should default to Indonesian")
  try {
    if (typeof navigator !== 'undefined' && navigator.language) {
      const low = navigator.language.toLowerCase();
      if (low.startsWith('id') || low.startsWith('ms')) return 'id';
      if (low.startsWith('en')) return 'id'; // Indonesian default unless explicitly changed by player in Settings
    }
  } catch {
    // fallback
  }
  return 'id';
}

export function getLanguage(): LanguageCode {
  return currentLanguage;
}

export function setLanguage(lang: LanguageCode): void {
  if (lang !== 'id' && lang !== 'en') return;
  if (currentLanguage === lang) return;
  currentLanguage = lang;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
  }
  for (const fn of listeners) {
    fn(lang);
  }
}

export function onLanguageChange(fn: (lang: LanguageCode) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function t(key: TranslationKey, vars?: Record<string, string | number>): string {
  const table = TABLES[currentLanguage] ?? ID_STRINGS;
  let text = table[key] ?? ID_STRINGS[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}
