import Phaser from 'phaser';
import { onLanguageChange, t } from '../i18n/i18n';
import { audioManager } from '../systems/audioManager';
import { gameState } from '../systems/gameState';
import { inputBridge } from '../systems/inputBridge';
import { hasValidSave } from '../systems/saveSystem';
import { overlayManager } from '../ui/OverlayManager';

/**
 * Pokémon Emerald-inspired Title Screen:
 * Phase 1: Dramatic Emerald skies, glowing aura beams, animated storm clouds,
 *          Official Black & White Rayquaza soaring in the center, metallic logo,
 *          and classic blinking "PRESS ANY BUTTON TO CONTINUE".
 * Phase 2: Clean Pokémon Black & White style menu (Continue / New Game / Settings).
 */
export class TitleScene extends Phaser.Scene {
  private phase: 'press_any' | 'menu' = 'press_any';
  private pressAnyContainer?: Phaser.GameObjects.Container;
  private menuContainer?: Phaser.GameObjects.Container;
  private menuButtons: Array<{
    key: 'continue' | 'new' | 'settings';
    bg: Phaser.GameObjects.Rectangle;
    accent: Phaser.GameObjects.Rectangle;
    text: Phaser.GameObjects.Text;
  }> = [];
  private selectedIndex = 0;
  private pressAnyText?: Phaser.GameObjects.Text;
  private titleText?: Phaser.GameObjects.Text;
  private subText?: Phaser.GameObjects.Text;
  private hintText?: Phaser.GameObjects.Text;
  private unsubLang?: () => void;
  private unsubAction?: () => void;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public create(): void {
    const { width, height } = this.scale;
    this.phase = 'press_any';
    overlayManager.setHudVisible(false);
    overlayManager.hideDialogue();
    inputBridge.setTouchControlsVisible(false);
    audioManager.playBgm('bw_title_screen');

    // === EMERALD SKY & STORM ATMOSPHERE ===
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x02120d, 0x042f22, 0x065f46, 0x021712, 1);
    bg.fillRect(0, 0, width, height);

    // Emerald diagonal sky energy beams (iconic Emerald mood)
    const beams = this.add.graphics().setAlpha(0.18);
    beams.fillStyle(0x34d399, 1);
    beams.fillTriangle(width * 0.5, 0, width * 0.14, height, width * 0.36, height);
    beams.fillTriangle(width * 0.5, 0, width * 0.64, height, width * 0.86, height);
    this.tweens.add({
      targets: beams,
      alpha: 0.07,
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Emerald stars / sky motes
    for (let i = 0; i < 48; i++) {
      const sx = Phaser.Math.Between(16, width - 16);
      const sy = Phaser.Math.Between(16, height - 40);
      const col = i % 3 === 0 ? 0xfef08a : 0x6ee7b7;
      const mote = this.add.circle(sx, sy, Phaser.Math.Between(1, 2), col, Phaser.Math.FloatBetween(0.25, 0.85));
      this.tweens.add({
        targets: mote,
        y: sy - Phaser.Math.Between(16, 44),
        alpha: 0.1,
        duration: Phaser.Math.Between(1800, 3800),
        yoyo: true,
        repeat: -1,
      });
    }

    // Drifting emerald-tinted clouds
    for (let i = 0; i < 8; i++) {
      const cy = height - 110 + (i % 3) * 34;
      const cloud = this.add.ellipse(i * 155, cy, 320, 96, 0x10b981, 0.16);
      this.tweens.add({
        targets: cloud,
        x: cloud.x + 56,
        duration: 4600 + i * 420,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Periodic dramatic Emerald lightning glint
    const lightningFlash = this.add.rectangle(width / 2, height / 2, width, height, 0xd1fae5, 0).setDepth(4);
    this.time.addEvent({
      delay: 5400,
      loop: true,
      callback: () => {
        if (this.phase !== 'press_any') return;
        this.tweens.add({
          targets: lightningFlash,
          alpha: { from: 0.24, to: 0 },
          duration: 240,
          ease: 'Quad.easeOut',
        });
      },
    });

    // === ICONIC EMERALD RAYQUAZA CENTERPIECE (Official Black & White Sprite!) ===
    const aura = this.add.circle(width / 2, height * 0.52, 168, 0x10b981, 0.2).setDepth(5);
    const auraInner = this.add.circle(width / 2, height * 0.52, 118, 0x6ee7b7, 0.22).setDepth(5);
    this.tweens.add({
      targets: [aura, auraInner],
      scale: 1.12,
      alpha: 0.08,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    if (this.textures.exists('pkmn_rayquaza_front')) {
      const ray = this.add
        .image(width / 2, height * 0.53, 'pkmn_rayquaza_front')
        .setScale(3.5)
        .setDepth(8);
      this.tweens.add({
        targets: ray,
        y: height * 0.53 - 12,
        duration: 2200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // === METALLIC POKÉMON EMERALD STYLE TITLE LOGO ===
    this.titleText = this.add
      .text(width / 2, 92, t('gameTitle'), {
        fontFamily: 'Segoe UI, Impact, sans-serif',
        fontSize: '56px',
        fontStyle: 'bold',
        color: '#fef08a',
        stroke: '#064e3b',
        strokeThickness: 12,
      })
      .setOrigin(0.5)
      .setDepth(20);
    this.titleText.setShadow(0, 6, '#022c22', 8, true, true);

    const ribbon = this.add
      .rectangle(width / 2, 148, 300, 32, 0x065f46, 0.92)
      .setStrokeStyle(2, 0x34d399)
      .setDepth(19);
    this.subText = this.add
      .text(width / 2, 148, t('gameSubtitle'), {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ecfdf5',
        letterSpacing: 3,
      })
      .setOrigin(0.5)
      .setDepth(20);
    void ribbon;

    // === PHASE 1: "PRESS ANY BUTTON TO CONTINUE" ===
    this.pressAnyContainer = this.add.container(0, 0).setDepth(30);
    const promptBg = this.add
      .rectangle(width / 2, height - 76, 520, 48, 0x022c22, 0.78)
      .setStrokeStyle(2, 0x34d399);
    this.pressAnyText = this.add
      .text(width / 2, height - 76, t('pressAnyButton'), {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#f0fdf4',
        stroke: '#022c22',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.pressAnyContainer.add([promptBg, this.pressAnyText]);

    this.tweens.add({
      targets: this.pressAnyText,
      alpha: 0.25,
      duration: 680,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // === PHASE 2: POKÉMON BLACK & WHITE STYLE MAIN MENU (Hidden until any button pressed) ===
    this.buildMainMenu();

    // Any key or click on Phase 1 -> Emerald flash -> Main Menu
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (overlayManager.isModalOpen()) return;
      if (this.phase === 'press_any') {
        ev.preventDefault();
        this.enterMainMenu();
        return;
      }
      if (ev.code === 'ArrowUp' || ev.code === 'KeyW') this.moveSelection(-1);
      else if (ev.code === 'ArrowDown' || ev.code === 'KeyS') this.moveSelection(1);
      else if (ev.code === 'Enter' || ev.code === 'Space' || ev.code === 'KeyZ') this.activateSelected();
      else if (ev.code === 'Escape') overlayManager.openSettings();
    });

    this.input.on('pointerdown', () => {
      if (overlayManager.isModalOpen()) return;
      if (this.phase === 'press_any') {
        this.enterMainMenu();
      }
    });

    this.unsubAction = inputBridge.onAction((btn) => {
      if (overlayManager.isModalOpen()) return;
      if (this.phase === 'press_any') {
        this.enterMainMenu();
        return;
      }
      if (btn === 'a') this.activateSelected();
      if (btn === 'menu') overlayManager.toggleSettings();
    });

    this.unsubLang = onLanguageChange(() => this.refreshLocalizedTexts());

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubLang?.();
      this.unsubAction?.();
    });
  }

  private buildMainMenu(): void {
    const { width, height } = this.scale;
    const saveAvailable = hasValidSave();
    this.menuContainer = this.add.container(0, 0).setDepth(35).setVisible(false).setAlpha(0);

    // Subtle B&W inspired dark backdrop panel behind menu items
    const panel = this.add
      .rectangle(width / 2, height - 150, 380, 232, 0x09131a, 0.9)
      .setStrokeStyle(3, 0x34d399);
    this.menuContainer.add(panel);

    this.menuButtons = [];
    const items: Array<{ key: 'continue' | 'new' | 'settings'; label: string; enabled: boolean }> = [
      { key: 'continue', label: t('continueGame'), enabled: saveAvailable },
      { key: 'new', label: t('newGame'), enabled: true },
      { key: 'settings', label: t('settings'), enabled: true },
    ];

    items.forEach((item, idx) => {
      const by = height - 216 + idx * 62;
      const rect = this.add
        .rectangle(width / 2, by, 336, 48, item.enabled ? 0x111827 : 0x1e293b, item.enabled ? 0.96 : 0.45)
        .setStrokeStyle(2, item.enabled ? 0x38bdf8 : 0x475569);

      const accent = this.add.rectangle(width / 2 - 160, by, 8, 40, item.enabled ? 0x10b981 : 0x475569);

      const label = this.add
        .text(width / 2, by, item.label, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '19px',
          fontStyle: 'bold',
          color: item.enabled ? '#f8fafc' : '#64748b',
        })
        .setOrigin(0.5);

      if (item.enabled) {
        rect.setInteractive({ useHandCursor: true });
        rect.on('pointerover', () => {
          if (this.selectedIndex !== idx) {
            this.selectedIndex = idx;
            audioManager.playSfx('ui_select');
            this.refreshSelection();
          }
        });
        rect.on('pointerdown', (pointer: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
          ev.stopPropagation();
          void pointer;
          this.selectedIndex = idx;
          this.activateSelected();
        });
      }

      this.menuContainer?.add([rect, accent, label]);
      this.menuButtons.push({ key: item.key, bg: rect, accent, text: label });
    });

    this.hintText = this.add
      .text(width / 2, height - 22, t('controlsHint'), {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        color: '#a7f3d0',
      })
      .setOrigin(0.5);
    this.menuContainer.add(this.hintText);

    this.selectedIndex = saveAvailable ? 0 : 1;
    this.refreshSelection();
  }

  private enterMainMenu(): void {
    if (this.phase === 'menu') return;
    this.phase = 'menu';
    audioManager.playSfx('emerald_start');

    // Classic Pokémon Emerald white flash transition!
    this.cameras.main.flash(320, 236, 253, 245);
    this.pressAnyContainer?.setVisible(false);
    this.menuContainer?.setVisible(true);
    this.tweens.add({
      targets: this.menuContainer,
      alpha: 1,
      duration: 240,
      ease: 'Cubic.easeOut',
    });
  }

  private refreshLocalizedTexts(): void {
    this.titleText?.setText(t('gameTitle'));
    this.subText?.setText(t('gameSubtitle'));
    this.pressAnyText?.setText(t('pressAnyButton'));
    this.hintText?.setText(t('controlsHint'));
    for (const btn of this.menuButtons) {
      if (btn.key === 'new') btn.text.setText(t('newGame'));
      if (btn.key === 'continue') btn.text.setText(t('continueGame'));
      if (btn.key === 'settings') btn.text.setText(t('settings'));
    }
  }

  private moveSelection(delta: number): void {
    if (overlayManager.isModalOpen()) return;
    const len = this.menuButtons.length;
    for (let step = 0; step < len; step++) {
      this.selectedIndex = (this.selectedIndex + delta + len) % len;
      if (this.menuButtons[this.selectedIndex].key !== 'continue' || hasValidSave()) {
        break;
      }
    }
    audioManager.playSfx('ui_select');
    this.refreshSelection();
  }

  private refreshSelection(): void {
    this.menuButtons.forEach((btn, idx) => {
      const enabled = btn.key !== 'continue' || hasValidSave();
      const active = idx === this.selectedIndex && enabled;
      btn.bg.setFillStyle(active ? 0x0284c7 : 0x111827, enabled ? 0.96 : 0.45);
      btn.bg.setStrokeStyle(active ? 3 : 2, active ? 0x7dd3fc : enabled ? 0x334155 : 0x334155);
      btn.accent.setFillStyle(active ? 0xfef08a : enabled ? 0x10b981 : 0x475569);
    });
  }

  private activateSelected(): void {
    if (overlayManager.isModalOpen()) return;
    const item = this.menuButtons[this.selectedIndex];
    if (!item) return;
    audioManager.playSfx('ui_click');

    if (item.key === 'new') {
      this.cameras.main.fadeOut(320, 0, 0, 0);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        this.scene.start('PrologueScene');
      });
    } else if (item.key === 'continue') {
      if (gameState.loadFromStorage()) {
        this.scene.start('OverworldScene');
      } else {
        overlayManager.showToast(t('noSaveFound'));
      }
    } else if (item.key === 'settings') {
      overlayManager.openSettings();
    }
  }
}
