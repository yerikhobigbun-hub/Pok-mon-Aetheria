import { getBgmById, SFX_REGISTRY, type MusicTrackEntry } from '../data/musicRegistry';
import { getSettings, onSettingsChange } from './settings';
import type { GameSettings } from '../types';

// Strict 1:1 SFX mapping matching each audio file's exact purpose and filename
const SFX_ALIASES: Record<string, string> = {
  // UI interactions -> dedicated UI SFX files (never battle/ability SFX!)
  ui_click: 'sfx_ui_click',
  ui_confirm: 'sfx_ui_click',
  ui_select: 'sfx_ui_select',
  ui_cancel: 'sfx_ui_cancel',
  emerald_start: 'sfx_emerald_start',
  // Battle hit effectiveness -> exact hit-*.mp3 files
  hit_normal: 'sfx_hit_normal',
  hit_super: 'sfx_hit_super',
  hit_weak: 'sfx_hit_weak',
  // Battle states & actions -> exact in-battle-*.mp3 / stat-*.mp3 / status-*.mp3 files
  faint: 'sfx_faint',
  heal: 'sfx_heal_hp',
  heal_status: 'sfx_heal_status',
  low_hp: 'sfx_low_hp',
  switch: 'sfx_switch',
  pokeball_throw: 'sfx_switch',
  catch_success: 'sfx_pokeball_catch',
  flee: 'sfx_flee',
  level_up: 'sfx_level_up',
  stat_rise: 'sfx_stat_rise',
  stat_fall: 'sfx_stat_fall',
  status_burn: 'sfx_status_burn',
  status_freeze: 'sfx_status_freeze',
  status_para: 'sfx_status_para',
  status_poison: 'sfx_status_poison',
  ability: 'sfx_ability',
  item: 'sfx_item',
  // Environment -> exact door-opening.mp3 & tall-grass.mp3
  door: 'sfx_door',
  grass: 'sfx_grass',
};

/**
 * HTML5 Audio Manager supporting smooth BGM transitions (zero overlapping music),
 * SFX playback, volume/mute controls, and browser autoplay unlocking.
 */
export class AudioManager {
  private currentBgmId: string | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private unlocked = false;
  private pendingBgmId: string | null = null;
  private settings: GameSettings;

  constructor() {
    this.settings = getSettings();
    onSettingsChange((next) => {
      this.settings = next;
      this.applyVolumeToCurrentBgm();
    });

    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.unlocked = true;
        if (this.pendingBgmId) {
          const target = this.pendingBgmId;
          this.pendingBgmId = null;
          this.playBgm(target);
        }
      };
      window.addEventListener('pointerdown', unlock, { once: true });
      window.addEventListener('keydown', unlock, { once: true });
    }
  }

  public getCurrentBgmId(): string | null {
    return this.currentBgmId;
  }

  public getCurrentBgmMeta(): MusicTrackEntry | null {
    return this.currentBgmId ? getBgmById(this.currentBgmId) ?? null : null;
  }

  public playBgm(trackId: string): void {
    const meta = getBgmById(trackId);
    if (!meta || !meta.bundledPath) return;

    // Never restart or overlap the exact same track
    if (this.currentBgmId === meta.id && this.bgmAudio && !this.bgmAudio.paused) {
      this.applyVolumeToCurrentBgm();
      return;
    }

    this.stopBgm();
    this.currentBgmId = meta.id;

    if (typeof Audio === 'undefined') return;

    const url = meta.bundledPath.startsWith('/') ? meta.bundledPath : `/${meta.bundledPath}`;
    const audio = new Audio(url);
    audio.loop = meta.loop;
    audio.preload = 'auto';
    audio.volume = this.settings.soundEnabled ? this.settings.musicVolume : 0;
    this.bgmAudio = audio;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (!this.unlocked) {
          this.pendingBgmId = meta.id;
        }
      });
    }
  }

  public stopBgm(): void {
    if (this.bgmAudio) {
      try {
        this.bgmAudio.pause();
        this.bgmAudio.currentTime = 0;
      } catch {
        // ignore audio stop errors
      }
      this.bgmAudio = null;
    }
    this.currentBgmId = null;
  }

  public playSfx(sfxId: string): void {
    if (!this.settings.soundEnabled || this.settings.sfxVolume <= 0) return;
    if (typeof Audio === 'undefined') return;

    const resolvedId =
      SFX_ALIASES[sfxId] ??
      (sfxId.startsWith('move_') ? `sfx_${sfxId}` : sfxId);

    const entry = SFX_REGISTRY.find((e) => e.id === resolvedId);
    if (!entry) return;

    try {
      const url = entry.bundledPath.startsWith('/') ? entry.bundledPath : `/${entry.bundledPath}`;
      const sfx = new Audio(url);
      sfx.volume = this.settings.sfxVolume;
      const p = sfx.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } catch {
      // Ignore audio errors
    }
  }

  private applyVolumeToCurrentBgm(): void {
    if (!this.bgmAudio) return;
    const vol = this.settings.soundEnabled ? this.settings.musicVolume : 0;
    this.bgmAudio.volume = Math.max(0, Math.min(1, vol));
    if (this.settings.soundEnabled && this.bgmAudio.paused && this.unlocked) {
      this.bgmAudio.play().catch(() => {});
    }
  }
}

export const audioManager = new AudioManager();
