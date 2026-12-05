import { FAST_TRAVEL_DESTINATIONS } from '../data/leagueMaps';
import { getSpecies } from '../data/pokemon';
import { getLanguage, onLanguageChange, t } from '../i18n/i18n';
import { audioManager } from '../systems/audioManager';
import { gameState } from '../systems/gameState';
import { getExpForLevel, MAX_LEVEL } from '../systems/progression';
import {
  canToggleSettingsOpen,
  getSettings,
  markSettingsClosed,
  updateSettings,
} from '../systems/settings';
import {
  buyShopItem,
  depositToPcBox,
  SHOP_CATALOG,
  withdrawFromPcBox,
} from '../systems/shopAndPc';
import type { InventoryState, LanguageCode, PokemonInstance } from '../types';

export interface DialogueChoice {
  label: string;
  value: string;
}

class OverlayManager {
  private root: HTMLElement | null = null;
  private modalEl: HTMLElement | null = null;
  private toastEl: HTMLElement | null = null;
  private hudEl: HTMLElement | null = null;
  private dialogueEl: HTMLElement | null = null;

  private activeModal: 'none' | 'settings' | 'party' | 'map' | 'starter' | 'name_input' | 'shop' | 'pc_box' = 'none';
  private onReturnToTitleCb?: () => void;
  private onFastTravelCb?: (mapId: string, x: number, y: number, label: string) => void;
  private hudVisible = false;
  private toastTimer?: number;
  private currentMapName = '';

  public init(onReturnToTitle?: () => void): void {
    this.onReturnToTitleCb = onReturnToTitle;
    if (typeof document === 'undefined') return;
    this.root = document.getElementById('ui-overlay');
    if (!this.root) return;

    this.root.innerHTML = `
      <div id="hud-bar" class="hud-bar hidden"></div>
      <div id="dialogue-box" class="dialogue-box hidden"></div>
      <div id="modal-backdrop" class="modal-backdrop hidden"></div>
      <div id="toast-banner" class="toast-banner hidden"></div>
    `;

    this.hudEl = document.getElementById('hud-bar');
    this.dialogueEl = document.getElementById('dialogue-box');
    this.modalEl = document.getElementById('modal-backdrop');
    this.toastEl = document.getElementById('toast-banner');

    onLanguageChange(() => {
      if (this.hudVisible) this.renderHud();
      if (this.activeModal === 'settings') this.renderSettingsModal();
      if (this.activeModal === 'party') this.renderPartyModal();
      if (this.activeModal === 'map') this.renderMapModal();
      if (this.activeModal === 'shop') this.renderShopModal();
      if (this.activeModal === 'pc_box') this.renderPcBoxModal();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' || e.key === 'x' || e.key === 'X') {
        if (
          this.activeModal === 'settings' ||
          this.activeModal === 'party' ||
          this.activeModal === 'map' ||
          this.activeModal === 'shop' ||
          this.activeModal === 'pc_box'
        ) {
          e.preventDefault();
          e.stopPropagation();
          this.closeModal();
        }
      }
    });
  }

  public isModalOpen(): boolean {
    return this.activeModal !== 'none';
  }

  public isDialogueOpen(): boolean {
    return Boolean(this.dialogueEl && !this.dialogueEl.classList.contains('hidden'));
  }

  public showToast(message: string, durationMs = 2600): void {
    if (!this.toastEl) return;
    this.toastEl.textContent = message;
    this.toastEl.classList.remove('hidden');
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl?.classList.add('hidden');
    }, durationMs);
  }

  public setHudVisible(visible: boolean, mapName?: string): void {
    this.hudVisible = visible;
    if (mapName !== undefined) this.currentMapName = mapName;
    if (!this.hudEl) return;
    this.hudEl.classList.toggle('hidden', !visible);
    if (visible) this.renderHud();
  }

  public setFastTravelHandler(cb?: (mapId: string, x: number, y: number, label: string) => void): void {
    this.onFastTravelCb = cb;
  }

  public getCurrentQuestText(): string {
    const st = gameState.getState();
    const flags = st.storyFlags;
    if (!flags.starterChosen) return t('questChooseStarter');
    if (!flags.ditoOpeningBattleDone) return t('questDefendLab');
    if (!flags.alvaroRoute1EncounterDone) return t('questExploreRoute1');
    if (!flags.verdantGymDefeated) return t('questChallengeGym');
    if (!flags.dunecrestGymDefeated) return t('questChallengeDunecrestGym');
    if (st.badges.length < 8) return t('questAllGymsProgress', { count: st.badges.length });
    if (!flags.championDefeated) return t('questChallengeLeague');
    return t('questDemoComplete');
  }

  public renderHud(): void {
    if (!this.hudEl) return;
    const st = gameState.getState();
    this.hudEl.innerHTML = `
      <div class="hud-left">
        <div class="hud-location">${this.currentMapName || 'Verdant Town'}</div>
        <div class="hud-quest"><span class="quest-pill">${t('questLabel')}</span> ${this.getCurrentQuestText()}</div>
      </div>
      <div class="hud-right">
        <div class="hud-stat">${t('badgesLabel')}: <strong>${st.badges.length}</strong></div>
        <div class="hud-stat">₽<strong>${st.money}</strong></div>
        <button class="hud-btn" id="btn-hud-party">${t('partyButton')} (${st.party.length})</button>
        <button class="hud-btn" id="btn-hud-pc">${t('pcButton')} (${st.pcBox.length})</button>
        <button class="hud-btn" id="btn-hud-map">${t('mapButton')}</button>
        <button class="hud-btn" id="btn-hud-save">${t('saveButton')}</button>
        <button class="hud-btn primary" id="btn-hud-settings">${t('settingsButton')}</button>
      </div>
    `;

    this.hudEl.querySelector('#btn-hud-party')?.addEventListener('click', () => this.openParty());
    this.hudEl.querySelector('#btn-hud-pc')?.addEventListener('click', () => this.openPcBox());
    this.hudEl.querySelector('#btn-hud-map')?.addEventListener('click', () => this.openMap());
    this.hudEl.querySelector('#btn-hud-save')?.addEventListener('click', () => {
      const res = gameState.saveToStorage();
      audioManager.playSfx('ui_confirm');
      this.showToast(res.ok ? t('gameSavedToast') : t('saveErrorToast'));
    });
    this.hudEl.querySelector('#btn-hud-settings')?.addEventListener('click', () => this.openSettings());
  }

  public openSettings(): void {
    if (this.activeModal === 'settings') return;
    if (!canToggleSettingsOpen()) return;
    this.activeModal = 'settings';
    audioManager.playSfx('ui_select');
    this.renderSettingsModal();
  }

  public toggleSettings(): void {
    if (this.activeModal === 'settings') {
      this.closeModal();
    } else if (this.activeModal === 'none') {
      this.openSettings();
    }
  }

  private renderSettingsModal(): void {
    if (!this.modalEl) return;
    const s = getSettings();
    const bgmMeta = audioManager.getCurrentBgmMeta();
    const bgmText = bgmMeta
      ? `${bgmMeta.title} (${bgmMeta.origin === 'fanmade' ? 'Fan-Made' : 'B&W'})`
      : '—';

    this.modalEl.classList.remove('hidden');
    this.modalEl.innerHTML = `
      <div class="modal-card" role="dialog" aria-label="${t('settingsTitle')}">
        <div class="modal-header">
          <h2>${t('settingsTitle')}</h2>
          <button class="icon-close" id="btn-close-modal" aria-label="${t('close')}">✕</button>
        </div>
        <div class="settings-grid">
          <div class="setting-row">
            <label>${t('languageLabel')}</label>
            <div class="segmented">
              <button class="seg-btn ${s.language === 'id' ? 'active' : ''}" data-lang="id">${t('langIndonesian')}</button>
              <button class="seg-btn ${s.language === 'en' ? 'active' : ''}" data-lang="en">${t('langEnglish')}</button>
            </div>
          </div>

          <div class="setting-row">
            <label>${t('soundLabel')}</label>
            <button class="toggle-btn ${s.soundEnabled ? 'on' : 'off'}" id="btn-toggle-sound">
              ${s.soundEnabled ? t('soundOn') : t('soundOff')}
            </button>
          </div>

          <div class="setting-row">
            <label for="slider-bgm">${t('musicVolumeLabel')}: <span id="val-bgm">${Math.round(s.musicVolume * 100)}%</span></label>
            <input id="slider-bgm" type="range" min="0" max="100" value="${Math.round(s.musicVolume * 100)}" />
          </div>

          <div class="setting-row">
            <label for="slider-sfx">${t('sfxVolumeLabel')}: <span id="val-sfx">${Math.round(s.sfxVolume * 100)}%</span></label>
            <input id="slider-sfx" type="range" min="0" max="100" value="${Math.round(s.sfxVolume * 100)}" />
          </div>

          <div class="setting-row subtle">
            <span>${t('currentBgmLabel')}</span>
            <span class="bgm-badge">${bgmText}</span>
          </div>
        </div>

        <div class="modal-footer">
          <button class="action-btn secondary" id="btn-settings-save">${t('saveNow')}</button>
          ${this.onReturnToTitleCb ? `<button class="action-btn danger" id="btn-settings-title">${t('returnToTitle')}</button>` : ''}
          <button class="action-btn primary" id="btn-settings-close">${t('close')}</button>
        </div>
      </div>
    `;

    this.modalEl.querySelector('#btn-close-modal')?.addEventListener('click', () => this.closeModal());
    this.modalEl.querySelector('#btn-settings-close')?.addEventListener('click', () => this.closeModal());

    this.modalEl.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = btn.dataset.lang as LanguageCode;
        updateSettings({ language: lang });
        audioManager.playSfx('ui_confirm');
      });
    });

    this.modalEl.querySelector('#btn-toggle-sound')?.addEventListener('click', () => {
      const next = !getSettings().soundEnabled;
      updateSettings({ soundEnabled: next });
      this.renderSettingsModal();
    });

    const bgmSlider = this.modalEl.querySelector<HTMLInputElement>('#slider-bgm');
    bgmSlider?.addEventListener('input', () => {
      const pct = Number(bgmSlider.value);
      const label = this.modalEl?.querySelector('#val-bgm');
      if (label) label.textContent = `${pct}%`;
      updateSettings({ musicVolume: pct / 100 });
    });

    const sfxSlider = this.modalEl.querySelector<HTMLInputElement>('#slider-sfx');
    sfxSlider?.addEventListener('input', () => {
      const pct = Number(sfxSlider.value);
      const label = this.modalEl?.querySelector('#val-sfx');
      if (label) label.textContent = `${pct}%`;
      updateSettings({ sfxVolume: pct / 100 });
    });

    this.modalEl.querySelector('#btn-settings-save')?.addEventListener('click', () => {
      const res = gameState.saveToStorage();
      audioManager.playSfx('ui_confirm');
      this.showToast(res.ok ? t('gameSavedToast') : t('saveErrorToast'));
    });

    this.modalEl.querySelector('#btn-settings-title')?.addEventListener('click', () => {
      this.closeModal();
      this.onReturnToTitleCb?.();
    });
  }

  public openParty(): void {
    this.activeModal = 'party';
    audioManager.playSfx('ui_select');
    this.renderPartyModal();
  }

  private renderPartyModal(): void {
    if (!this.modalEl) return;
    const party = gameState.getState().party;
    this.modalEl.classList.remove('hidden');

    const cards =
      party.length === 0
        ? `<p class="empty-msg">${t('emptyParty')}</p>`
        : party
            .map((p: PokemonInstance) => {
              const sp = getSpecies(p.speciesId);
              const hpPct = Math.round((p.currentHp / p.maxHp) * 100);
              const curFloor = getExpForLevel(p.growthRate, p.level);
              const nextFloor = p.level >= MAX_LEVEL ? curFloor : getExpForLevel(p.growthRate, p.level + 1);
              const expPct =
                p.level >= MAX_LEVEL
                  ? 100
                  : Math.min(100, Math.max(0, Math.round(((p.experience - curFloor) / Math.max(1, nextFloor - curFloor)) * 100)));
              const hpColor = hpPct > 50 ? '#34d399' : hpPct > 20 ? '#fbbf24' : '#f87171';
              return `
                <div class="party-card ${p.isFainted ? 'fainted' : ''}">
                  <img class="pixel-sprite" src="/assets/sprites/pokemon/${sp.id}_front.png" alt="${sp.name}" />
                  <div class="party-info">
                    <div class="party-top">
                      <strong>${sp.name}</strong>
                      <span class="lv-badge">${t('lvShort')}${p.level}</span>
                    </div>
                    <div class="type-row">${sp.types.map((ty) => `<span class="type-chip type-${ty}">${ty.toUpperCase()}</span>`).join('')}</div>
                    <div class="bar-label">${t('hpShort')} ${p.currentHp}/${p.maxHp} ${p.isFainted ? `(${t('faintedTag')})` : ''}</div>
                    <div class="bar-track"><div class="bar-fill" style="width:${hpPct}%;background:${hpColor}"></div></div>
                    <div class="bar-label">${t('expShort')} ${p.level >= MAX_LEVEL ? 'MAX' : `${expPct}%`}</div>
                    <div class="bar-track exp"><div class="bar-fill exp" style="width:${expPct}%"></div></div>
                  </div>
                </div>
              `;
            })
            .join('');

    this.modalEl.innerHTML = `
      <div class="modal-card wide">
        <div class="modal-header">
          <h2>${t('partyTitle')} (${party.length}/6)</h2>
          <button class="icon-close" id="btn-close-modal">✕</button>
        </div>
        <div class="party-grid">${cards}</div>
        <div class="modal-footer">
          <button class="action-btn primary" id="btn-close-bottom">${t('close')}</button>
        </div>
      </div>
    `;

    this.modalEl.querySelector('#btn-close-modal')?.addEventListener('click', () => this.closeModal());
    this.modalEl.querySelector('#btn-close-bottom')?.addEventListener('click', () => this.closeModal());
  }

  public openMap(): void {
    this.activeModal = 'map';
    audioManager.playSfx('ui_select');
    this.renderMapModal();
  }

  public openShop(): void {
    this.activeModal = 'shop';
    audioManager.playSfx('ui_select');
    this.renderShopModal();
  }

  private renderShopModal(): void {
    if (!this.modalEl) return;
    const st = gameState.getState();
    const isEn = getLanguage() === 'en';
    this.modalEl.classList.remove('hidden');

    const rows = SHOP_CATALOG.map((item) => {
      const owned = st.inventory[item.id] ?? 0;
      const affordable = st.money >= item.price;
      return `
        <div class="party-card" style="justify-content:space-between;">
          <div style="flex:1;">
            <strong>${isEn ? item.nameEn : item.nameId}</strong>
            <div style="font-size:12px;color:#cbd5e1;margin-top:2px;">${isEn ? item.descEn : item.descId}</div>
            <div style="font-size:11px;color:#93c5fd;margin-top:4px;">${t('ownedLabel')}: <strong>${owned}</strong> • ₽${item.price}</div>
          </div>
          <button class="action-btn ${affordable ? 'primary' : 'secondary'}" data-buy="${item.id}" ${!affordable ? 'disabled style="opacity:0.45;"' : ''}>
            ${t('buyButton')} (₽${item.price})
          </button>
        </div>
      `;
    }).join('');

    this.modalEl.innerHTML = `
      <div class="modal-card wide">
        <div class="modal-header">
          <h2>${t('shopTitle')} — ₽${st.money}</h2>
          <button class="icon-close" id="btn-close-modal">✕</button>
        </div>
        <p class="starter-sub" style="margin-bottom:12px;">${t('shopWelcome')}</p>
        <div style="display:flex;flex-direction:column;gap:10px;">${rows}</div>
        <div class="modal-footer">
          <button class="action-btn primary" id="btn-close-bottom">${t('close')}</button>
        </div>
      </div>
    `;

    this.modalEl.querySelector('#btn-close-modal')?.addEventListener('click', () => this.closeModal());
    this.modalEl.querySelector('#btn-close-bottom')?.addEventListener('click', () => this.closeModal());
    this.modalEl.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const itemId = btn.dataset.buy as keyof InventoryState;
        const entry = SHOP_CATALOG.find((e) => e.id === itemId);
        const res = buyShopItem(st, itemId, 1);
        if (res.ok && entry) {
          audioManager.playSfx('ui_confirm');
          gameState.saveToStorage();
          this.showToast(t('boughtToast', { item: isEn ? entry.nameEn : entry.nameId, money: st.money }), 1800);
          this.renderHud();
          this.renderShopModal();
        } else {
          this.showToast(t('insufficientFundsToast'), 1800);
        }
      });
    });
  }

  public openPcBox(): void {
    this.activeModal = 'pc_box';
    audioManager.playSfx('ui_select');
    this.renderPcBoxModal();
  }

  private renderPcBoxModal(): void {
    if (!this.modalEl) return;
    const st = gameState.getState();
    this.modalEl.classList.remove('hidden');

    const renderList = (list: PokemonInstance[], mode: 'party' | 'pc') => {
      if (list.length === 0) {
        return `<p class="empty-msg" style="color:#94a3b8;font-size:13px;">${mode === 'party' ? t('emptyParty') : t('pcEmptyBox')}</p>`;
      }
      return list
        .map((p, idx) => {
          const sp = getSpecies(p.speciesId);
          return `
            <div class="party-card" style="padding:8px 10px;">
              <img class="pixel-sprite" style="width:48px;height:48px;" src="/assets/sprites/pokemon/${sp.id}_front.png" alt="${sp.name}" />
              <div style="flex:1;">
                <strong>${sp.name}</strong> <span class="lv-badge">${t('lvShort')}${p.level}</span>
                <div style="font-size:11px;color:#cbd5e1;">${t('hpShort')} ${p.currentHp}/${p.maxHp}</div>
              </div>
              <button class="action-btn ${mode === 'party' ? 'secondary' : 'primary'}" data-${mode === 'party' ? 'deposit' : 'withdraw'}="${idx}">
                ${mode === 'party' ? t('depositButton') : t('withdrawButton')}
              </button>
            </div>
          `;
        })
        .join('');
    };

    this.modalEl.innerHTML = `
      <div class="modal-card wide">
        <div class="modal-header">
          <h2>${t('pcBoxTitle')}</h2>
          <button class="icon-close" id="btn-close-modal">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;">
          <div>
            <h3 style="margin:0 0 8px;font-size:14px;color:#93c5fd;">${t('pcActivePartyHeading')} (${st.party.length}/6)</h3>
            <div style="display:flex;flex-direction:column;gap:8px;">${renderList(st.party, 'party')}</div>
          </div>
          <div>
            <h3 style="margin:0 0 8px;font-size:14px;color:#fde68a;">${t('pcStoredHeading')} (${st.pcBox.length})</h3>
            <div style="display:flex;flex-direction:column;gap:8px;">${renderList(st.pcBox, 'pc')}</div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="action-btn primary" id="btn-close-bottom">${t('close')}</button>
        </div>
      </div>
    `;

    this.modalEl.querySelector('#btn-close-modal')?.addEventListener('click', () => this.closeModal());
    this.modalEl.querySelector('#btn-close-bottom')?.addEventListener('click', () => this.closeModal());

    this.modalEl.querySelectorAll<HTMLButtonElement>('[data-deposit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = depositToPcBox(st, Number(btn.dataset.deposit));
        if (res.ok) {
          audioManager.playSfx('ui_confirm');
          gameState.saveToStorage();
          this.showToast(t('pcMovedToast'), 1600);
          this.renderHud();
          this.renderPcBoxModal();
        } else {
          this.showToast(t('pcLastPokemonToast'), 2000);
        }
      });
    });

    this.modalEl.querySelectorAll<HTMLButtonElement>('[data-withdraw]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = withdrawFromPcBox(st, Number(btn.dataset.withdraw));
        if (res.ok) {
          audioManager.playSfx('ui_confirm');
          gameState.saveToStorage();
          this.showToast(t('pcMovedToast'), 1600);
          this.renderHud();
          this.renderPcBoxModal();
        } else {
          this.showToast(t('pcPartyFullToast'), 2000);
        }
      });
    });
  }

  private renderMapModal(): void {
    if (!this.modalEl) return;
    const isEn = getLanguage() === 'en';
    const st = gameState.getState();
    this.modalEl.classList.remove('hidden');

    const flyBtns = FAST_TRAVEL_DESTINATIONS.map((d) => {
      const lbl = isEn ? d.labelEn : d.labelId;
      const isHere = st.currentMapId === d.mapId;
      return `<button class="action-btn ${isHere ? 'primary' : 'secondary'}" style="font-size:12px;padding:7px 10px;text-align:left;" data-fly="${d.mapId}" data-x="${d.x}" data-y="${d.y}" data-lbl="${lbl}">${lbl}</button>`;
    }).join('');

    this.modalEl.innerHTML = `
      <div class="modal-card wide">
        <div class="modal-header">
          <h2>${t('regionMapTitle')} (${st.badges.length}/8 ${t('badgesLabel')})</h2>
          <button class="icon-close" id="btn-close-modal">✕</button>
        </div>
        <div class="region-map-wrap">
          <img class="region-map-img" style="max-height:36vh;" src="/assets/maps/map_aetheria.png" alt="Map Aetheria" />
          <p class="region-map-desc">${t('regionMapDesc')}</p>
        </div>
        <div style="margin-top:12px;">
          <h3 style="margin:0 0 8px;font-size:13px;color:#93c5fd;">${t('fastTravelHeading')}</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:6px;">${flyBtns}</div>
        </div>
        <div class="modal-footer">
          <button class="action-btn primary" id="btn-close-bottom">${t('close')}</button>
        </div>
      </div>
    `;
    this.modalEl.querySelector('#btn-close-modal')?.addEventListener('click', () => this.closeModal());
    this.modalEl.querySelector('#btn-close-bottom')?.addEventListener('click', () => this.closeModal());
    this.modalEl.querySelectorAll<HTMLButtonElement>('[data-fly]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (st.party.length === 0) {
          this.showToast(t('fastTravelNeedStarter'), 2400);
          return;
        }
        const mapId = btn.dataset.fly!;
        const x = Number(btn.dataset.x);
        const y = Number(btn.dataset.y);
        const lbl = btn.dataset.lbl ?? mapId;
        this.closeModal();
        this.onFastTravelCb?.(mapId, x, y, lbl);
      });
    });
  }

  public openStarterPicker(onPick: (speciesId: 'charmander' | 'bulbasaur' | 'squirtle') => void): void {
    if (!this.modalEl) return;
    this.activeModal = 'starter';
    this.modalEl.classList.remove('hidden');
    const starters: Array<'charmander' | 'bulbasaur' | 'squirtle'> = ['charmander', 'bulbasaur', 'squirtle'];

    this.modalEl.innerHTML = `
      <div class="modal-card wide">
        <div class="modal-header">
          <h2>${t('starterTableTitle')}</h2>
          <button class="icon-close" id="btn-close-modal">✕</button>
        </div>
        <p class="starter-sub">${t('starterTableSubtitle')}</p>
        <div class="starter-grid">
          ${starters
            .map((id) => {
              const sp = getSpecies(id);
              return `
                <button class="starter-card" data-starter="${id}">
                  <img class="pixel-sprite lg" src="/assets/sprites/pokemon/${id}_front.png" alt="${sp.name}" />
                  <strong>${sp.name}</strong>
                  <div class="type-row">${sp.types.map((ty) => `<span class="type-chip type-${ty}">${ty.toUpperCase()}</span>`).join('')}</div>
                  <span class="starter-lv">Lv. 5</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    this.modalEl.querySelector('#btn-close-modal')?.addEventListener('click', () => this.closeModal());
    this.modalEl.querySelectorAll<HTMLButtonElement>('[data-starter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.starter as 'charmander' | 'bulbasaur' | 'squirtle';
        this.closeModal();
        onPick(chosen);
      });
    });
  }

  public promptTextInput(title: string, placeholder: string, defaultValue: string, onSubmit: (value: string) => void): void {
    if (!this.modalEl) return;
    this.activeModal = 'name_input';
    this.modalEl.classList.remove('hidden');
    this.modalEl.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h2>${title}</h2>
        </div>
        <form id="name-input-form" class="name-form">
          <input id="player-name-field" type="text" maxlength="14" value="${defaultValue}" placeholder="${placeholder}" autocomplete="off" />
          <button type="submit" class="action-btn primary">${t('confirm')}</button>
        </form>
      </div>
    `;

    const field = this.modalEl.querySelector<HTMLInputElement>('#player-name-field');
    field?.focus();
    field?.select();

    this.modalEl.querySelector('#name-input-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = field?.value.trim() || defaultValue || 'Aether';
      this.closeModal();
      onSubmit(val);
    });
  }

  public showDialogue(
    speaker: string | null,
    text: string,
    choices?: DialogueChoice[],
    onAdvance?: (choiceValue?: string) => void
  ): void {
    if (!this.dialogueEl) return;
    this.dialogueEl.classList.remove('hidden');

    const choicesHtml =
      choices && choices.length > 0
        ? `<div class="dialogue-choices">${choices
            .map((c, idx) => `<button class="dialogue-choice-btn" data-choice="${c.value}" data-idx="${idx}">${c.label}</button>`)
            .join('')}</div>`
        : `<div class="dialogue-continue">▼ ${t('continuePrompt')}</div>`;

    this.dialogueEl.innerHTML = `
      ${speaker ? `<div class="dialogue-speaker">${speaker}</div>` : ''}
      <div class="dialogue-text">${text}</div>
      ${choicesHtml}
    `;

    if (choices && choices.length > 0) {
      this.dialogueEl.onclick = null;
      this.dialogueEl.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          audioManager.playSfx('ui_confirm');
          onAdvance?.(btn.dataset.choice);
        });
      });
    } else {
      this.dialogueEl.onclick = () => {
        audioManager.playSfx('ui_select');
        onAdvance?.();
      };
    }
  }

  public hideDialogue(): void {
    if (!this.dialogueEl) return;
    this.dialogueEl.classList.add('hidden');
    this.dialogueEl.onclick = null;
  }

  public closeModal(): void {
    if (this.activeModal === 'settings') {
      markSettingsClosed();
    }
    this.activeModal = 'none';
    if (this.modalEl) {
      this.modalEl.classList.add('hidden');
      this.modalEl.innerHTML = '';
    }
    audioManager.playSfx('ui_cancel');
  }
}

export const overlayManager = new OverlayManager();
