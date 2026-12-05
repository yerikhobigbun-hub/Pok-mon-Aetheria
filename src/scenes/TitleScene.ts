import Phaser from 'phaser';
import { onLanguageChange, t } from '../i18n/i18n';
import { audioManager } from '../systems/audioManager';
import { gameState } from '../systems/gameState';
import { inputBridge } from '../systems/inputBridge';
import { hasValidSave } from '../systems/saveSystem';
import { PhaserVisualNovelStage } from '../systems/VisualNovelStage';
import { overlayManager } from '../ui/OverlayManager';

export class TitleScene extends Phaser.Scene {
  private stage?: PhaserVisualNovelStage;
  private menuButtons: Array<{ key: 'new' | 'continue' | 'settings'; bg: Phaser.GameObjects.Rectangle; text: Phaser.GameObjects.Text }> = [];
  private selectedIndex = 0;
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
    overlayManager.setHudVisible(false);
    overlayManager.hideDialogue();
    inputBridge.setTouchControlsVisible(false);
    audioManager.playBgm('bw_title_screen');

    // Atmospheric sky-above-clouds backdrop
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x091229, 0x0f1f44, 0x1d3566, 0x0b162d, 1);
    bg.fillRect(0, 0, width, height);

    // Twinkling stars
    for (let i = 0; i < 42; i++) {
      const sx = Phaser.Math.Between(16, width - 16);
      const sy = Phaser.Math.Between(14, Math.floor(height * 0.52));
      const star = this.add.circle(sx, sy, Phaser.Math.Between(1, 2), 0xe0f2fe, Phaser.Math.FloatBetween(0.3, 0.9));
      this.tweens.add({
        targets: star,
        alpha: 0.15,
        duration: Phaser.Math.Between(1100, 2600),
        yoyo: true,
        repeat: -1,
      });
    }

    // Soft clouds below
    for (let i = 0; i < 7; i++) {
      const cloud = this.add.ellipse(
        i * 175,
        height - 70 + (i % 2) * 20,
        280,
        90,
        0x3b82f6,
        0.16
      );
      this.tweens.add({
        targets: cloud,
        x: cloud.x + 40,
        duration: 5000 + i * 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Legendary Rayquaza floating silhouette above clouds
    if (this.textures.exists('pkmn_rayquaza_front')) {
      const ray = this.add.image(width / 2, 165, 'pkmn_rayquaza_front').setScale(2.1).setAlpha(0.28);
      this.tweens.add({
        targets: ray,
        y: 152,
        duration: 2600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Stage Professor Dito (left) and Alvaro (right, mirrored toward center non-destructively!)
    this.stage = new PhaserVisualNovelStage(this, 10);
    this.stage.enter('dito', { variant: 'fullbody', slot: 'left', mirrored: false, highlighted: true });
    this.stage.enter('alvaro', { variant: 'fullbody', slot: 'right', mirrored: true, highlighted: true });

    // Title Banner
    this.titleText = this.add
      .text(width / 2, 102, t('gameTitle'), {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '46px',
        fontStyle: 'bold',
        color: '#f0f9ff',
        stroke: '#1e3a8a',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(20);

    this.subText = this.add
      .text(width / 2, 146, t('gameSubtitle'), {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '16px',
        color: '#93c5fd',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(20);

    // Interactive Menu Buttons
    const saveAvailable = hasValidSave();
    this.menuButtons = [];
    const items: Array<{ key: 'new' | 'continue' | 'settings'; label: string; enabled: boolean }> = [
      { key: 'new', label: t('newGame'), enabled: true },
      { key: 'continue', label: t('continueGame'), enabled: saveAvailable },
      { key: 'settings', label: t('settings'), enabled: true },
    ];

    items.forEach((item, idx) => {
      const by = 292 + idx * 62;
      const rect = this.add
        .rectangle(width / 2, by, 286, 48, item.enabled ? 0x0f172a : 0x1e293b, item.enabled ? 0.92 : 0.45)
        .setStrokeStyle(2, item.enabled ? 0x60a5fa : 0x475569)
        .setDepth(25);

      const label = this.add
        .text(width / 2, by, item.label, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '19px',
          fontStyle: 'bold',
          color: item.enabled ? '#f8fafc' : '#64748b',
        })
        .setOrigin(0.5)
        .setDepth(26);

      if (item.enabled) {
        rect.setInteractive({ useHandCursor: true });
        rect.on('pointerover', () => {
          this.selectedIndex = idx;
          this.refreshSelection();
        });
        rect.on('pointerdown', () => {
          this.selectedIndex = idx;
          this.activateSelected();
        });
      }

      this.menuButtons.push({ key: item.key, bg: rect, text: label });
    });

    this.hintText = this.add
      .text(width / 2, height - 30, t('controlsHint'), {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        color: '#cbd5e1',
      })
      .setOrigin(0.5)
      .setDepth(25);

    this.selectedIndex = saveAvailable ? 1 : 0;
    this.refreshSelection();

    // Keyboard Controls
    this.input.keyboard?.on('keydown-UP', () => this.moveSelection(-1));
    this.input.keyboard?.on('keydown-W', () => this.moveSelection(-1));
    this.input.keyboard?.on('keydown-DOWN', () => this.moveSelection(1));
    this.input.keyboard?.on('keydown-S', () => this.moveSelection(1));
    this.input.keyboard?.on('keydown-ENTER', () => this.activateSelected());
    this.input.keyboard?.on('keydown-SPACE', () => this.activateSelected());
    this.input.keyboard?.on('keydown-Z', () => this.activateSelected());
    this.input.keyboard?.on('keydown-ESC', () => {
      if (!overlayManager.isModalOpen()) overlayManager.openSettings();
    });

    this.unsubAction = inputBridge.onAction((btn) => {
      if (btn === 'a') this.activateSelected();
      if (btn === 'menu') overlayManager.toggleSettings();
    });

    this.unsubLang = onLanguageChange(() => this.refreshLocalizedTexts());

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubLang?.();
      this.unsubAction?.();
      this.stage?.destroy();
    });
  }

  private refreshLocalizedTexts(): void {
    this.titleText?.setText(t('gameTitle'));
    this.subText?.setText(t('gameSubtitle'));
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
      btn.bg.setFillStyle(active ? 0x1d4ed8 : 0x0f172a, enabled ? 0.95 : 0.45);
      btn.bg.setStrokeStyle(active ? 3 : 2, active ? 0x93c5fd : enabled ? 0x60a5fa : 0x475569);
    });
  }

  private activateSelected(): void {
    if (overlayManager.isModalOpen()) return;
    const item = this.menuButtons[this.selectedIndex];
    if (!item) return;
    audioManager.playSfx('ui_confirm');

    if (item.key === 'new') {
      this.scene.start('PrologueScene');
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
