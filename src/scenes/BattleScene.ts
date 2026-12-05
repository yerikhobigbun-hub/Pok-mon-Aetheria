import Phaser from 'phaser';
import { getMove } from '../data/moves';
import { getSpecies } from '../data/pokemon';
import { getTrainer } from '../data/trainers';
import { getLanguage, t } from '../i18n/i18n';
import { audioManager } from '../systems/audioManager';
import { BattleEngine, type BattleAction, type BattleEventLog } from '../systems/battleEngine';
import { gameState } from '../systems/gameState';
import { inputBridge } from '../systems/inputBridge';
import { healParty } from '../systems/progression';
import { overlayManager } from '../ui/OverlayManager';
import type { InventoryState, PokemonInstance } from '../types';

interface BattleSceneInitData {
  isWild: boolean;
  wildPokemon?: PokemonInstance;
  trainerId?: string;
}

interface SlotVisual {
  sprite: Phaser.GameObjects.Image;
  hpBg: Phaser.GameObjects.Rectangle;
  hpFill: Phaser.GameObjects.Rectangle;
  nameText: Phaser.GameObjects.Text;
  hpText: Phaser.GameObjects.Text;
  boxBg: Phaser.GameObjects.Rectangle;
}

export class BattleScene extends Phaser.Scene {
  private engine!: BattleEngine;
  private initData!: BattleSceneInitData;

  private playerVisuals: Array<SlotVisual | null> = [];
  private enemyVisuals: Array<SlotVisual | null> = [];
  private commandContainer?: HTMLElement;
  private logTextEl?: HTMLElement;

  private pendingActions: BattleAction[] = [];
  private activeSlotQueueIndex = 0;
  private isResolvingTurn = false;
  private selectedMoveId?: string;

  constructor() {
    super({ key: 'BattleScene' });
  }

  public init(data: BattleSceneInitData): void {
    this.initData = data;
  }

  public create(): void {
    const { width, height } = this.scale;
    const st = gameState.getState();

    overlayManager.setHudVisible(false);
    overlayManager.hideDialogue();
    inputBridge.setTouchControlsVisible(false);

    const trainer = this.initData.trainerId ? getTrainer(this.initData.trainerId) : undefined;
    const isDouble = Boolean(trainer?.isDoubleBattle);

    this.engine = new BattleEngine({
      battleId: `battle_${Date.now()}_${trainer?.id ?? 'wild'}`,
      isWild: this.initData.isWild,
      isDoubleBattle: isDouble,
      playerParty: st.party,
      inventory: st.inventory,
      wildPokemon: this.initData.wildPokemon,
      trainer,
    });

    // Play appropriate canon/fanmade battle track
    if (trainer) {
      audioManager.playBgm(trainer.bgmTrackId);
    } else if (this.initData.wildPokemon?.speciesId === 'rayquaza') {
      audioManager.playBgm('fan_vs_legendary');
    } else {
      audioManager.playBgm('bw_wild_battle');
    }

    this.drawArenaBackdrop(width, height, trainer?.id);
    this.drawFeaturedTrainerSprites(width, height, trainer?.id);
    this.buildSlotVisuals(width, height);
    this.mountBattleCommandBar();

    // Intro banner
    if (this.initData.isWild && this.initData.wildPokemon) {
      const sp = getSpecies(this.initData.wildPokemon.speciesId);
      this.setLogText(t('wildAppeared', { species: sp.name, level: this.initData.wildPokemon.level }));
    } else if (trainer?.allyCharacterId === 'dito') {
      const allySpecies = this.engine.allyParty[0] ? getSpecies(this.engine.allyParty[0].speciesId).name : 'Riolu';
      this.setLogText(`${t('trainerChallenged', { trainer: trainer.name })} ${t('partnerJoined', { species: allySpecies })}`);
    } else if (trainer?.isDoubleBattle) {
      this.setLogText(t('doubleLeadersChallenged', { trainer: trainer.name }));
    } else if (trainer) {
      this.setLogText(t('trainerChallenged', { trainer: trainer.name }));
    }

    this.beginPlayerCommandCollection();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unmountBattleCommandBar();
    });
  }

  private drawArenaBackdrop(width: number, height: number, trainerId?: string): void {
    const g = this.add.graphics();
    if (trainerId === 'alvaro_route1' || trainerId === 'shattered_lab_raid') {
      // Dramatic dark Shattered atmosphere
      g.fillGradientStyle(0x110c24, 0x1e1338, 0x2a1a4a, 0x0e0a1a, 1);
      g.fillRect(0, 0, width, height);
      g.fillStyle(0x312352, 0.9);
      g.fillEllipse(width * 0.72, 232, 310, 80);
      g.fillEllipse(width * 0.28, 382, 340, 88);
    } else if (trainerId === 'dunecrest_gym_fidel') {
      // Dunecrest Ground Gym Sandstorm Canyon Arena
      g.fillGradientStyle(0x7c3f18, 0xb45309, 0xd97706, 0x92400e, 1);
      g.fillRect(0, 0, width, height);
      g.fillStyle(0xd9a86c, 0.95);
      g.fillRect(0, 270, width, height - 270);
      g.fillStyle(0xb98249, 0.95);
      g.fillEllipse(width * 0.72, 232, 320, 82);
      g.fillEllipse(width * 0.28, 382, 350, 90);
      // Blowing Sandstorm streak particles
      for (let i = 0; i < 22; i++) {
        const streak = this.add.rectangle(
          Phaser.Math.Between(0, width),
          Phaser.Math.Between(40, 420),
          Phaser.Math.Between(18, 42),
          2,
          0xfef3c7,
          0.35
        );
        this.tweens.add({
          targets: streak,
          x: streak.x - 160,
          y: streak.y + 18,
          duration: Phaser.Math.Between(650, 1250),
          repeat: -1,
          onRepeat: () => {
            streak.x = width + Phaser.Math.Between(10, 80);
            streak.y = Phaser.Math.Between(30, 420);
          },
        });
      }
    } else if (trainerId === 'solaris_gym_william') {
      g.fillGradientStyle(0x0f172a, 0x1e3a8a, 0x1d4ed8, 0x0f172a, 1);
      g.fillRect(0, 0, width, height);
      g.fillStyle(0x334155, 0.95);
      g.fillRect(0, 270, width, height - 270);
      g.fillStyle(0xfacc15, 0.35);
      g.fillEllipse(width * 0.72, 232, 310, 78);
      g.fillEllipse(width * 0.28, 382, 340, 88);
    } else if (trainerId === 'coralbay_gym_arel') {
      g.fillGradientStyle(0x0c4a6e, 0x0284c7, 0x38bdf8, 0x0369a1, 1);
      g.fillRect(0, 0, width, height);
      g.fillStyle(0x0ea5e9, 0.9);
      g.fillRect(0, 270, width, height - 270);
      g.fillStyle(0x7dd3fc, 0.85);
      g.fillEllipse(width * 0.72, 232, 310, 78);
      g.fillEllipse(width * 0.28, 382, 340, 88);
    } else if (trainerId === 'nocturne_gym_dion' || trainerId === 'e4_rico') {
      g.fillGradientStyle(0x1e1035, 0x3b0764, 0x581c87, 0x0f0720, 1);
      g.fillRect(0, 0, width, height);
      g.fillStyle(0x3b2358, 0.9);
      g.fillEllipse(width * 0.72, 232, 310, 78);
      g.fillEllipse(width * 0.28, 382, 340, 88);
    } else if (trainerId === 'frostpeak_gym_fidel') {
      g.fillGradientStyle(0x1e3a5f, 0x38bdf8, 0xbae6fd, 0xe0f2fe, 1);
      g.fillRect(0, 0, width, height);
      g.fillStyle(0xe0f2fe, 0.95);
      g.fillRect(0, 270, width, height - 270);
      g.fillStyle(0x93c5fd, 0.85);
      g.fillEllipse(width * 0.72, 232, 310, 78);
      g.fillEllipse(width * 0.28, 382, 340, 88);
    } else if (trainerId === 'hanamori_gym_cessa' || trainerId === 'e4_esther') {
      g.fillGradientStyle(0x4a1d6a, 0x9d174d, 0xf472b6, 0x581c87, 1);
      g.fillRect(0, 0, width, height);
      g.fillStyle(0xfbcfe8, 0.65);
      g.fillEllipse(width * 0.72, 232, 310, 78);
      g.fillEllipse(width * 0.28, 382, 340, 88);
    } else if (trainerId === 'e4_pieter') {
      g.fillGradientStyle(0x450a0a, 0x991b1b, 0xea580c, 0x431407, 1);
      g.fillRect(0, 0, width, height);
      g.fillStyle(0xf97316, 0.55);
      g.fillEllipse(width * 0.72, 232, 310, 78);
      g.fillEllipse(width * 0.28, 382, 340, 88);
    } else if (trainerId === 'e4_yerikho') {
      g.fillGradientStyle(0x1e293b, 0x475569, 0x94a3b8, 0x0f172a, 1);
      g.fillRect(0, 0, width, height);
      g.fillStyle(0x64748b, 0.92);
      g.fillRect(0, 270, width, height - 270);
      g.fillStyle(0xcbd5e1, 0.85);
      g.fillEllipse(width * 0.72, 232, 310, 78);
      g.fillEllipse(width * 0.28, 382, 340, 88);
    } else if (trainerId === 'kingsguard_gym_levin' || trainerId === 'aetheria_champion') {
      g.fillGradientStyle(0x172554, 0x312e81, 0x4f46e5, 0x1e1b4b, 1);
      g.fillRect(0, 0, width, height);
      g.fillStyle(0xeab308, 0.4);
      g.fillEllipse(width * 0.72, 232, 320, 82);
      g.fillEllipse(width * 0.28, 382, 350, 90);
    } else if (trainerId === 'verdant_gym_kenny_eci') {
      // Verdant Gym Grassy Terrain Arena
      g.fillGradientStyle(0x164e34, 0x1d6b45, 0x3b8c52, 0x1a472d, 1);
      g.fillRect(0, 0, width, height);
      g.fillStyle(0x4ead5b, 0.95);
      g.fillEllipse(width * 0.72, 232, 330, 86);
      g.fillEllipse(width * 0.28, 382, 360, 92);
      // Floating grassy pollen particles
      for (let i = 0; i < 16; i++) {
        const dot = this.add.circle(
          Phaser.Math.Between(60, width - 60),
          Phaser.Math.Between(70, 390),
          3,
          0xbef264,
          0.65
        );
        this.tweens.add({
          targets: dot,
          y: dot.y - 24,
          alpha: 0.15,
          duration: Phaser.Math.Between(1600, 2900),
          yoyo: true,
          repeat: -1,
        });
      }
    } else {
      // Bright Gen V Overworld Route Arena
      g.fillGradientStyle(0x2563eb, 0x60a5fa, 0xbfdbfe, 0x86efac, 1);
      g.fillRect(0, 0, width, height);
      g.fillStyle(0x4ade80, 0.95);
      g.fillRect(0, 270, width, height - 270);
      g.fillStyle(0x86efac, 0.95);
      g.fillEllipse(width * 0.72, 232, 300, 76);
      g.fillEllipse(width * 0.28, 382, 340, 86);
    }
  }

  /**
   * Part 2.5 Battle Scene Integration:
   * Displays Professor Dito's original full-body sprite beside the player during the opening allied battle,
   * and Alvaro's original full-body sprite during the Shattered Leader boss battle!
   */
  private drawFeaturedTrainerSprites(width: number, _height: number, trainerId?: string): void {
    if (trainerId === 'shattered_lab_raid' && this.textures.exists('dito_fullbody_sheet')) {
      const dito = this.add.sprite(84, 412, 'dito_fullbody_sheet').setScale(0.46).setOrigin(0.5, 1).setDepth(4);
      if (this.anims.exists('dito_fullbody_idle')) dito.play('dito_fullbody_idle');
      this.add
        .text(84, 420, 'Prof. Dito (ALLY)', {
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#e0f2fe',
          backgroundColor: 'rgba(15,23,42,0.8)',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(5);
    }

    if (trainerId === 'alvaro_route1' && this.textures.exists('alvaro_fullbody_sheet')) {
      const alvaro = this.add
        .sprite(width - 84, 248, 'alvaro_fullbody_sheet')
        .setScale(0.44)
        .setOrigin(0.5, 1)
        .setFlipX(true)
        .setDepth(4);
      if (this.anims.exists('alvaro_fullbody_idle')) alvaro.play('alvaro_fullbody_idle');
    }

    if (trainerId === 'verdant_gym_kenny_eci') {
      if (this.textures.exists('kenny_fullbody')) {
        this.add.image(width - 118, 224, 'kenny_fullbody').setOrigin(0.5, 1).setScale(0.82).setAlpha(0.94).setDepth(3);
      }
      if (this.textures.exists('eci_fullbody')) {
        this.add.image(width - 48, 228, 'eci_fullbody').setOrigin(0.5, 1).setScale(0.82).setAlpha(0.94).setDepth(3);
      }
    }

    // Official Gen 5 Black & White Trainer sprites for all Gym Leaders, Rivals, Grunts, Elite Four & Champion
    const bwTrainerMap: Record<string, string> = {
      rival_michael_route1: 'michael_fullbody',
      shattered_lab_raid: 'shattered_grunt_fullbody',
      shattered_plains_scout: 'shattered_grunt_fullbody',
      dunecrest_gym_fidel: 'fidel_fullbody',
      solaris_gym_william: 'william_fullbody',
      coralbay_gym_arel: 'arel_fullbody',
      nocturne_gym_dion: 'dion_fullbody',
      frostpeak_gym_fidel: 'fidel_ice_fullbody',
      hanamori_gym_cessa: 'cessa_fullbody',
      kingsguard_gym_levin: 'levin_fullbody',
      e4_pieter: 'pieter_fullbody',
      e4_rico: 'rico_fullbody',
      e4_yerikho: 'yerikho_fullbody',
      e4_esther: 'esther_fullbody',
      aetheria_champion: 'champion_fullbody',
    };
    const leaderTex = trainerId ? bwTrainerMap[trainerId] : undefined;
    if (leaderTex && this.textures.exists(leaderTex)) {
      this.add.image(width - 82, 232, leaderTex).setOrigin(0.5, 1).setScale(0.92).setAlpha(0.96).setDepth(4);
    }
  }

  private buildSlotVisuals(width: number, _height: number): void {
    const isDouble = this.engine.isDoubleBattle;

    const enemyCoords = isDouble
      ? [
          { x: width * 0.62, y: 204, hudX: width - 255, hudY: 30 },
          { x: width * 0.8, y: 224, hudX: width - 255, hudY: 98 },
        ]
      : [{ x: width * 0.72, y: 205, hudX: width - 270, hudY: 42 }];

    const playerCoords = isDouble
      ? [
          { x: width * 0.24, y: 344, hudX: 24, hudY: 324 },
          { x: width * 0.42, y: 364, hudX: 24, hudY: 392 },
        ]
      : [{ x: width * 0.28, y: 350, hudX: 30, hudY: 342 }];

    this.enemyVisuals = enemyCoords.map((pos) => this.createSlotVisual(pos.x, pos.y, pos.hudX, pos.hudY, true));
    this.playerVisuals = playerCoords.map((pos) => this.createSlotVisual(pos.x, pos.y, pos.hudX, pos.hudY, false));

    this.refreshAllSlotVisuals();
  }

  private createSlotVisual(
    spriteX: number,
    spriteY: number,
    hudX: number,
    hudY: number,
    isEnemy: boolean
  ): SlotVisual {
    const sprite = this.add
      .image(spriteX, spriteY, 'pkmn_charmander_front')
      .setScale(isEnemy ? 2.15 : 2.4)
      .setDepth(10);

    const boxBg = this.add
      .rectangle(hudX, hudY, 232, 58, 0x0f172a, 0.9)
      .setOrigin(0, 0)
      .setStrokeStyle(2, isEnemy ? 0xf87171 : 0x38bdf8)
      .setDepth(20);

    const nameText = this.add
      .text(hudX + 10, hudY + 6, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setDepth(21);

    const hpBg = this.add.rectangle(hudX + 10, hudY + 30, 210, 10, 0x1e293b).setOrigin(0, 0).setDepth(21);
    const hpFill = this.add.rectangle(hudX + 10, hudY + 30, 210, 10, 0x34d399).setOrigin(0, 0).setDepth(22);

    const hpText = this.add
      .text(hudX + 10, hudY + 42, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '11px',
        color: '#cbd5e1',
      })
      .setDepth(21);

    return { sprite, boxBg, hpBg, hpFill, nameText, hpText };
  }

  private refreshAllSlotVisuals(): void {
    const syncSide = (
      slots: typeof this.engine.playerSlots,
      visuals: Array<SlotVisual | null>,
      isEnemy: boolean
    ) => {
      visuals.forEach((vis, idx) => {
        if (!vis) return;
        const slot = slots[idx];
        const visible = Boolean(slot && !slot.pokemon.isFainted);
        vis.sprite.setVisible(visible);
        vis.boxBg.setVisible(visible);
        vis.hpBg.setVisible(visible);
        vis.hpFill.setVisible(visible);
        vis.nameText.setVisible(visible);
        vis.hpText.setVisible(visible);

        if (!slot || !visible) return;
        const sp = getSpecies(slot.pokemon.speciesId);
        const texKey = `pkmn_${sp.id}_${isEnemy ? 'front' : 'back'}`;
        if (this.textures.exists(texKey)) {
          vis.sprite.setTexture(texKey);
        }

        const tag = slot.owner === 'ally_npc' ? ` [${t('allyLabel')}]` : '';
        const statusTag = slot.pokemon.status !== 'none' ? ` [${slot.pokemon.status.toUpperCase()}]` : '';
        vis.nameText.setText(`${sp.name}${tag}  Lv.${slot.pokemon.level}${statusTag}`);

        const ratio = Math.max(0, Math.min(1, slot.pokemon.currentHp / slot.pokemon.maxHp));
        vis.hpFill.width = Math.round(210 * ratio);
        vis.hpFill.setFillStyle(ratio > 0.5 ? 0x34d399 : ratio > 0.2 ? 0xfbbf24 : 0xf87171);
        vis.hpText.setText(`HP ${slot.pokemon.currentHp}/${slot.pokemon.maxHp}`);
      });
    };

    syncSide(this.engine.playerSlots, this.playerVisuals, false);
    syncSide(this.engine.enemySlots, this.enemyVisuals, true);
  }

  private mountBattleCommandBar(): void {
    const root = document.getElementById('ui-overlay');
    if (!root) return;
    this.unmountBattleCommandBar();

    const panel = document.createElement('div');
    panel.id = 'battle-ui-panel';
    panel.style.cssText =
      'position:absolute;left:50%;bottom:12px;transform:translateX(-50%);width:min(900px,calc(100vw - 20px));' +
      'background:rgba(11,18,33,0.96);border:3px solid #60a5fa;border-radius:12px;padding:12px 16px;' +
      'pointer-events:auto;display:grid;grid-template-columns:1.15fr 1fr;gap:12px;z-index:40;';

    panel.innerHTML = `
      <div id="battle-log-pane" style="font-size:15px;line-height:1.45;color:#f8fafc;display:flex;align-items:center;min-height:84px;"></div>
      <div id="battle-cmd-pane" style="display:flex;flex-wrap:wrap;gap:8px;align-content:center;"></div>
    `;

    root.appendChild(panel);
    this.commandContainer = panel.querySelector('#battle-cmd-pane') as HTMLElement;
    this.logTextEl = panel.querySelector('#battle-log-pane') as HTMLElement;
  }

  private unmountBattleCommandBar(): void {
    document.getElementById('battle-ui-panel')?.remove();
    this.commandContainer = undefined;
    this.logTextEl = undefined;
  }

  private setLogText(msg: string): void {
    if (this.logTextEl) {
      this.logTextEl.textContent = msg;
    }
  }

  private beginPlayerCommandCollection(): void {
    if (this.engine.outcome !== 'ongoing') {
      this.showBattleResolution();
      return;
    }
    this.pendingActions = [];
    this.activeSlotQueueIndex = 0;
    this.renderMainCommandsForCurrentSlot();
  }

  private getCurrentControlledSlot() {
    const slots = this.engine.getPlayerControlledSlots();
    return slots[this.activeSlotQueueIndex] ?? null;
  }

  private renderMainCommandsForCurrentSlot(): void {
    if (!this.commandContainer || this.isResolvingTurn) return;
    const slot = this.getCurrentControlledSlot();
    if (!slot) {
      this.executeCollectedTurn();
      return;
    }

    const sp = getSpecies(slot.pokemon.speciesId);
    this.setLogText(`${sp.name} (Lv.${slot.pokemon.level}) — ${this.engine.isDoubleBattle ? `[Slot ${slot.slotIndex + 1}]` : ''}`);

    this.commandContainer.innerHTML = `
      <button class="action-btn primary" style="flex:1 1 44%;" data-cmd="fight">${t('battleFight')}</button>
      <button class="action-btn secondary" style="flex:1 1 44%;" data-cmd="bag">${t('battleBag')}</button>
      <button class="action-btn secondary" style="flex:1 1 44%;" data-cmd="pokemon">${t('battlePokemon')}</button>
      <button class="action-btn danger" style="flex:1 1 44%;" data-cmd="run">${t('battleRun')}</button>
    `;

    this.commandContainer.querySelector('[data-cmd="fight"]')?.addEventListener('click', () => this.renderMoveMenu());
    this.commandContainer.querySelector('[data-cmd="bag"]')?.addEventListener('click', () => this.renderBagMenu());
    this.commandContainer.querySelector('[data-cmd="pokemon"]')?.addEventListener('click', () => this.renderSwitchMenu());
    this.commandContainer.querySelector('[data-cmd="run"]')?.addEventListener('click', () => {
      this.queueAction({ actorSide: 'player', actorSlotIndex: slot.slotIndex, kind: 'run' });
    });
  }

  private renderMoveMenu(): void {
    const slot = this.getCurrentControlledSlot();
    if (!this.commandContainer || !slot) return;

    const buttons = slot.pokemon.moves
      .map((m) => {
        const mv = getMove(m.moveId);
        const name = getLanguage() === 'en' ? mv.nameEn : mv.nameId;
        return `<button class="action-btn secondary" style="flex:1 1 45%;text-align:left;" data-move="${mv.id}">
          <strong>${name}</strong><br/>
          <small style="opacity:0.85;">${mv.type.toUpperCase()} • PWR ${mv.power || '—'} • PP ${m.pp}/${m.maxPp}</small>
        </button>`;
      })
      .join('');

    this.commandContainer.innerHTML = `
      ${buttons}
      <button class="action-btn danger" style="flex:1 1 100%;" data-back="1">${t('back')}</button>
    `;

    this.commandContainer.querySelectorAll<HTMLButtonElement>('[data-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const moveId = btn.dataset.move!;
        const mv = getMove(moveId);
        const validEnemies = this.engine.getValidOpponentTargets();
        if (this.engine.isDoubleBattle && mv.target === 'single_opponent' && validEnemies.length > 1) {
          this.selectedMoveId = moveId;
          this.renderTargetMenu();
        } else {
          this.queueAction({
            actorSide: 'player',
            actorSlotIndex: slot.slotIndex,
            kind: 'move',
            moveId,
            targetSide: 'enemy',
            targetSlotIndex: validEnemies[0]?.slotIndex ?? 0,
          });
        }
      });
    });

    this.commandContainer.querySelector('[data-back]')?.addEventListener('click', () => {
      this.renderMainCommandsForCurrentSlot();
    });
  }

  private renderTargetMenu(): void {
    const slot = this.getCurrentControlledSlot();
    if (!this.commandContainer || !slot || !this.selectedMoveId) return;
    const validEnemies = this.engine.getValidOpponentTargets();
    this.setLogText(t('selectTargetPrompt'));

    this.commandContainer.innerHTML = `
      ${validEnemies
        .map((e) => {
          const sp = getSpecies(e.pokemon.speciesId);
          return `<button class="action-btn primary" style="flex:1 1 45%;" data-target="${e.slotIndex}">
            ${t('foeLabel')} #${e.slotIndex + 1}: ${sp.name} (Lv.${e.pokemon.level})
          </button>`;
        })
        .join('')}
      <button class="action-btn secondary" style="flex:1 1 100%;" data-back="1">${t('back')}</button>
    `;

    this.commandContainer.querySelectorAll<HTMLButtonElement>('[data-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetSlotIndex = Number(btn.dataset.target);
        this.queueAction({
          actorSide: 'player',
          actorSlotIndex: slot.slotIndex,
          kind: 'move',
          moveId: this.selectedMoveId,
          targetSide: 'enemy',
          targetSlotIndex,
        });
      });
    });

    this.commandContainer.querySelector('[data-back]')?.addEventListener('click', () => this.renderMoveMenu());
  }

  private renderBagMenu(): void {
    const slot = this.getCurrentControlledSlot();
    if (!this.commandContainer || !slot) return;
    const inv = this.engine.inventory;
    const items: Array<{ id: keyof InventoryState; label: string }> = [
      { id: 'potion', label: `${t('itemPotion')} (x${inv.potion})` },
      { id: 'super_potion', label: `${t('itemSuperPotion')} (x${inv.super_potion})` },
      { id: 'pokeball', label: `${t('itemPokeball')} (x${inv.pokeball})` },
      { id: 'greatball', label: `${t('itemGreatball')} (x${inv.greatball})` },
      { id: 'antidote', label: `${t('itemAntidote')} (x${inv.antidote})` },
    ];

    this.commandContainer.innerHTML = `
      ${items
        .map(
          (it) =>
            `<button class="action-btn secondary" style="flex:1 1 45%;" data-item="${it.id}" ${
              inv[it.id] <= 0 ? 'disabled style="opacity:0.45;"' : ''
            }>${it.label}</button>`
        )
        .join('')}
      <button class="action-btn danger" style="flex:1 1 100%;" data-back="1">${t('back')}</button>
    `;

    this.commandContainer.querySelectorAll<HTMLButtonElement>('[data-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const itemId = btn.dataset.item as keyof InventoryState;
        if ((inv[itemId] ?? 0) <= 0) return;
        this.queueAction({ actorSide: 'player', actorSlotIndex: slot.slotIndex, kind: 'item', itemId });
      });
    });
    this.commandContainer.querySelector('[data-back]')?.addEventListener('click', () => this.renderMainCommandsForCurrentSlot());
  }

  private renderSwitchMenu(): void {
    const slot = this.getCurrentControlledSlot();
    if (!this.commandContainer || !slot) return;
    const bench = this.engine.getAvailableBenchIndices();

    const buttons =
      bench.length === 0
        ? `<div style="width:100%;font-size:13px;color:#94a3b8;">${t('emptyParty')}</div>`
        : bench
            .map((idx) => {
              const p = this.engine.playerParty[idx];
              const sp = getSpecies(p.speciesId);
              return `<button class="action-btn primary" style="flex:1 1 45%;" data-switch="${idx}">
                ${sp.name} Lv.${p.level} (${p.currentHp}/${p.maxHp})
              </button>`;
            })
            .join('');

    this.commandContainer.innerHTML = `
      ${buttons}
      <button class="action-btn danger" style="flex:1 1 100%;" data-back="1">${t('back')}</button>
    `;

    this.commandContainer.querySelectorAll<HTMLButtonElement>('[data-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.queueAction({
          actorSide: 'player',
          actorSlotIndex: slot.slotIndex,
          kind: 'switch',
          switchPartyIndex: Number(btn.dataset.switch),
        });
      });
    });
    this.commandContainer.querySelector('[data-back]')?.addEventListener('click', () => this.renderMainCommandsForCurrentSlot());
  }

  private queueAction(action: BattleAction): void {
    audioManager.playSfx('ui_confirm');
    this.pendingActions.push(action);

    // Run or Capture ends turn input immediately
    if (action.kind === 'run' || (action.kind === 'item' && (action.itemId === 'pokeball' || action.itemId === 'greatball'))) {
      this.executeCollectedTurn();
      return;
    }

    this.activeSlotQueueIndex += 1;
    const slots = this.engine.getPlayerControlledSlots();
    if (this.activeSlotQueueIndex < slots.length) {
      this.renderMainCommandsForCurrentSlot();
    } else {
      this.executeCollectedTurn();
    }
  }

  private async executeCollectedTurn(): Promise<void> {
    this.isResolvingTurn = true;
    if (this.commandContainer) {
      this.commandContainer.innerHTML = `<div style="font-size:13px;color:#93c5fd;">...</div>`;
    }

    const events = this.engine.executeTurn(this.pendingActions);
    await this.playBattleEvents(events);

    this.refreshAllSlotVisuals();
    this.isResolvingTurn = false;

    if (this.engine.outcome !== 'ongoing') {
      this.showBattleResolution();
    } else {
      this.beginPlayerCommandCollection();
    }
  }

  private async playBattleEvents(events: BattleEventLog[]): Promise<void> {
    for (const ev of events) {
      if (ev.type === 'damage') {
        if (ev.moveId) {
          audioManager.playSfx(`move_${ev.moveId}`);
        }
        if (ev.effectiveness && ev.effectiveness > 1) audioManager.playSfx('hit_super');
        else if (ev.effectiveness && ev.effectiveness < 1) audioManager.playSfx('hit_weak');
        else if (!ev.moveId) audioManager.playSfx('hit_normal');
        this.playMoveVfx(ev.moveId, ev.targetUid);
        this.flashHitAnimation(ev.targetUid);
        this.refreshAllSlotVisuals();
        await this.delay(420);
        continue;
      }
      if (ev.type === 'faint') {
        audioManager.playSfx('faint');
      } else if (ev.type === 'capture') {
        audioManager.playSfx('catch_success');
      } else if (ev.type === 'item') {
        audioManager.playSfx('pokeball_throw');
      }

      const msg = t(ev.messageKey as Parameters<typeof t>[0], ev.vars);
      this.setLogText(msg);
      this.refreshAllSlotVisuals();
      await this.delay(680);
    }
  }

  private findSlotSprite(uid?: string): Phaser.GameObjects.Image | undefined {
    if (!uid) return undefined;
    for (let i = 0; i < this.enemyVisuals.length; i++) {
      if (this.engine.enemySlots[i]?.pokemon.uid === uid) return this.enemyVisuals[i]?.sprite;
    }
    for (let i = 0; i < this.playerVisuals.length; i++) {
      if (this.engine.playerSlots[i]?.pokemon.uid === uid) return this.playerVisuals[i]?.sprite;
    }
    return undefined;
  }

  /**
   * FireRed / Gen V inspired elemental battle VFX tailored by move type.
   */
  private playMoveVfx(moveId?: string, targetUid?: string): void {
    const spr = this.findSlotSprite(targetUid);
    if (!spr) return;
    const mv = getMove(moveId ?? 'tackle');

    const typeColors: Record<string, number> = {
      fire: 0xf97316,
      water: 0x38bdf8,
      grass: 0x22c55e,
      electric: 0xfacc15,
      ground: 0xd97706,
      rock: 0xa16207,
      ghost: 0x8b5cf6,
      dark: 0x4c1d95,
      flying: 0xbae6fd,
      psychic: 0xf472b6,
      ice: 0x67e8f9,
      dragon: 0x6366f1,
      fighting: 0xef4444,
    };
    const color = typeColors[mv.type] ?? 0xe2e8f0;

    // Ground & Rock attacks trigger a crisp earthquake camera tremor!
    if (mv.type === 'ground' || mv.type === 'rock') {
      this.cameras.main.shake(260, 0.009);
    }

    // Expanding elemental ring
    const ring = this.add.circle(spr.x, spr.y, 14, color, 0.35).setStrokeStyle(3, color).setDepth(28);
    this.tweens.add({
      targets: ring,
      scale: 3.4,
      alpha: 0,
      duration: 320,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });

    // 8 elemental burst particles radiating around the target
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      const dist = Phaser.Math.Between(36, 68);
      const part =
        mv.type === 'electric' || mv.type === 'flying'
          ? this.add.rectangle(spr.x, spr.y, 12, 4, color, 0.95).setRotation(angle).setDepth(29)
          : this.add.circle(spr.x, spr.y, Phaser.Math.Between(4, 7), color, 0.95).setDepth(29);
      this.tweens.add({
        targets: part,
        x: spr.x + Math.cos(angle) * dist,
        y: spr.y + Math.sin(angle) * dist - (mv.type === 'fire' ? 18 : 0),
        alpha: 0,
        scale: 0.3,
        duration: 340,
        ease: 'Quad.easeOut',
        onComplete: () => part.destroy(),
      });
    }
  }

  private flashHitAnimation(targetUid?: string): void {
    const spr = this.findSlotSprite(targetUid);
    if (!spr) return;
    this.tweens.add({
      targets: spr,
      alpha: 0.25,
      x: spr.x + 10,
      duration: 70,
      yoyo: true,
      repeat: 2,
    });
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => this.time.delayedCall(ms, resolve));
  }

  private showBattleResolution(): void {
    const st = gameState.getState();
    const lines: string[] = [];

    if (this.engine.outcome === 'victory') {
      const trainer = this.engine.trainer;
      audioManager.playBgm(trainer ? trainer.victoryBgmTrackId : 'bw_victory_wild');
      lines.push(t('battleWonTitle'));

      if (this.engine.expResult && this.engine.expResult.expReward > 0) {
        lines.push(t('expAllAwardMsg', { exp: this.engine.expResult.expReward }));
        for (const lu of this.engine.expResult.levelUps) {
          audioManager.playSfx('level_up');
          lines.push(t('levelUpMsg', { species: lu.speciesName, level: lu.toLevel }));
          for (const mvId of lu.learnedMoves) {
            lines.push(t('learnedMoveMsg', { species: lu.speciesName, move: getMove(mvId).nameEn }));
          }
          if (lu.evolvedFrom && lu.evolvedInto) {
            lines.push(t('evolvedMsg', { from: lu.evolvedFrom, to: lu.evolvedInto }));
          }
        }
      }

      if (trainer) {
        audioManager.playBgm(trainer.victoryBgmTrackId);
        st.money += trainer.rewardMoney;
        if (!st.defeatedTrainers.includes(trainer.id)) {
          st.defeatedTrainers.push(trainer.id);
        }
        if (trainer.id === 'shattered_lab_raid') st.storyFlags.ditoOpeningBattleDone = true;
        if (trainer.id === 'rival_michael_route1') st.storyFlags.michaelRoute1BattleDone = true;
        if (trainer.id === 'alvaro_route1') st.storyFlags.alvaroRoute1EncounterDone = true;
        const badgeMap: Record<string, { badgeName: string; flag: keyof typeof st.storyFlags }> = {
          verdant_gym_kenny_eci: { badgeName: 'Verdant Badge', flag: 'verdantGymDefeated' },
          dunecrest_gym_fidel: { badgeName: 'Dune Badge', flag: 'dunecrestGymDefeated' },
          solaris_gym_william: { badgeName: 'Solar Badge', flag: 'solarisGymDefeated' },
          coralbay_gym_arel: { badgeName: 'Coral Badge', flag: 'coralbayGymDefeated' },
          nocturne_gym_dion: { badgeName: 'Phantom Badge', flag: 'nocturneGymDefeated' },
          frostpeak_gym_fidel: { badgeName: 'Frost Badge', flag: 'frostpeakGymDefeated' },
          hanamori_gym_cessa: { badgeName: 'Mind Badge', flag: 'hanamoriGymDefeated' },
          kingsguard_gym_levin: { badgeName: 'Royal Badge', flag: 'kingsguardGymDefeated' },
        };

        if (trainer.id === 'shattered_plains_scout') {
          st.storyFlags.shatteredPlainsDone = true;
        }
        const gymAward = badgeMap[trainer.id];
        if (gymAward) {
          (st.storyFlags as unknown as Record<string, boolean>)[gymAward.flag] = true;
          if (!st.badges.includes(gymAward.badgeName)) {
            st.badges.push(gymAward.badgeName);
            lines.push(t('genericBadgeEarnedMsg', { badge: gymAward.badgeName }));
          }
        }
        if (trainer.id === 'e4_pieter') st.storyFlags.e4PieterDefeated = true;
        if (trainer.id === 'e4_rico') st.storyFlags.e4RicoDefeated = true;
        if (trainer.id === 'e4_yerikho') st.storyFlags.e4YerikhoDefeated = true;
        if (trainer.id === 'e4_esther') st.storyFlags.e4EstherDefeated = true;
        if (trainer.id === 'aetheria_champion') {
          st.storyFlags.championDefeated = true;
          lines.push(t('championVictoryMsg'));
        }
      }
    } else if (this.engine.outcome === 'caught' && this.engine.capturedPokemon) {
      audioManager.playBgm('bw_victory_wild');
      const captured = this.engine.capturedPokemon;
      if (!st.pokedexCaught.includes(captured.speciesId)) st.pokedexCaught.push(captured.speciesId);
      if (st.party.length < 6) {
        st.party.push(captured);
        lines.push(t('caughtSuccess', { species: getSpecies(captured.speciesId).name }));
      } else {
        st.pcBox.push(captured);
        lines.push(t('caughtToPc', { species: getSpecies(captured.speciesId).name }));
      }
    } else if (this.engine.outcome === 'fled') {
      lines.push(t('ranAwaySuccess'));
    } else {
      lines.push(t('battleLostTitle'));
      lines.push(t('battleLostRecovery'));
      healParty(st.party);
      st.currentMapId = 'verdant_town';
      st.playerTileX = 8;
      st.playerTileY = 7;
    }

    gameState.saveToStorage();
    this.setLogText(lines.join(' '));

    if (this.commandContainer) {
      this.commandContainer.innerHTML = `
        <button class="action-btn primary" style="flex:1 1 100%;" id="btn-battle-finish">${t('continuePrompt')}</button>
      `;
      this.commandContainer.querySelector('#btn-battle-finish')?.addEventListener('click', () => {
        this.unmountBattleCommandBar();
        this.scene.start('OverworldScene');
      });
    }
  }
}
