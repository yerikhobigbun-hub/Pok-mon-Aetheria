import Phaser from 'phaser';
import { CHARACTERS } from '../data/characters';
import { POKEMON_SPECIES } from '../data/pokemon';
import { t } from '../i18n/i18n';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#070b14');

    const titleText = this.add
      .text(width / 2, height / 2 - 44, t('gameTitle'), {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#e0f2fe',
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(width / 2, height / 2 + 8, 360, 16, 0x1e293b).setStrokeStyle(2, 0x60a5fa);
    const barFill = this.add.rectangle(width / 2 - 176, height / 2 + 8, 0, 10, 0x38bdf8).setOrigin(0, 0.5);
    const statusText = this.add
      .text(width / 2, height / 2 + 34, 'Loading Aetheria assets...', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        color: '#94a3b8',
      })
      .setOrigin(0.5);

    this.load.on('progress', (pct: number) => {
      barFill.width = Math.round(352 * pct);
      statusText.setText(`Loading Aetheria assets... ${Math.round(pct * 100)}%`);
    });

    this.load.on('complete', () => {
      titleText.setColor('#93c5fd');
      barBg.setStrokeStyle(2, 0x38bdf8);
    });

    // 1. Load Character Full-Body & Chibi Assets (Preserving originals + separate chibi sheets)
    for (const cfg of Object.values(CHARACTERS)) {
      if (cfg.fullBodySprite) {
        this.load.image(`${cfg.id}_fullbody`, `/${cfg.fullBodySprite}`);
      }
      if (cfg.fullBodySheet) {
        this.load.spritesheet(`${cfg.id}_fullbody_sheet`, `/${cfg.fullBodySheet.path}`, {
          frameWidth: cfg.fullBodySheet.frameWidth,
          frameHeight: cfg.fullBodySheet.frameHeight,
        });
      }
      if (cfg.chibiSprite) {
        this.load.image(`${cfg.id}_chibi`, `/${cfg.chibiSprite}`);
      }
      if (cfg.chibiSheet) {
        this.load.spritesheet(`${cfg.id}_chibi_sheet`, `/${cfg.chibiSheet.path}`, {
          frameWidth: cfg.chibiSheet.frameWidth,
          frameHeight: cfg.chibiSheet.frameHeight,
        });
      }
    }

    // 2. Load Pokémon Front & Back Pixel-Art Sprites (96x96)
    for (const sp of Object.values(POKEMON_SPECIES)) {
      this.load.image(`pkmn_${sp.id}_front`, `/${sp.frontSprite}`);
      this.load.image(`pkmn_${sp.id}_back`, `/${sp.backSprite}`);
    }

    // 3. Load Untouched Region Map & extra Frostpeak Ice Trainer sprite
    this.load.image('map_aetheria', '/assets/maps/map_aetheria.png');
    this.load.image('fidel_ice_fullbody', '/assets/sprites/characters/fidel_ice_fullbody.png');
  }

  public create(): void {
    // Register full-body idle animations for Professor Dito and Alvaro (12 crisp frames @ 320x480)
    if (this.textures.exists('dito_fullbody_sheet') && !this.anims.exists('dito_fullbody_idle')) {
      this.anims.create({
        key: 'dito_fullbody_idle',
        frames: this.anims.generateFrameNumbers('dito_fullbody_sheet', { start: 0, end: 11 }),
        frameRate: 7,
        repeat: -1,
      });
    }

    if (this.textures.exists('alvaro_fullbody_sheet') && !this.anims.exists('alvaro_fullbody_idle')) {
      this.anims.create({
        key: 'alvaro_fullbody_idle',
        frames: this.anims.generateFrameNumbers('alvaro_fullbody_sheet', { start: 0, end: 11 }),
        frameRate: 7,
        repeat: -1,
      });
    }

    // Register 4-direction walk animations for every chibi sheet (3 cols x 4 rows: down, left, right, up)
    const dirs = ['down', 'left', 'right', 'up'] as const;
    for (const cfg of Object.values(CHARACTERS)) {
      const sheetKey = `${cfg.id}_chibi_sheet`;
      if (!this.textures.exists(sheetKey)) continue;
      dirs.forEach((dir, rowIdx) => {
        const animKey = `${sheetKey}_walk_${dir}`;
        if (!this.anims.exists(animKey)) {
          const base = rowIdx * 3;
          this.anims.create({
            key: animKey,
            frames: [
              { key: sheetKey, frame: base + 1 },
              { key: sheetKey, frame: base + 0 },
              { key: sheetKey, frame: base + 2 },
              { key: sheetKey, frame: base + 0 },
            ],
            frameRate: 8,
            repeat: -1,
          });
        }
      });
    }

    this.scene.start('TitleScene');
  }
}
