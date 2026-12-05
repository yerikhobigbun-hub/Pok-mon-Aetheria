import Phaser from 'phaser';
import { getMap, SOLID_TILES, type GameMapData, type MapNpc, type TileKind } from '../data/maps';
import { getSpecies } from '../data/pokemon';
import { getTrainer } from '../data/trainers';
import { getLanguage, onLanguageChange, t } from '../i18n/i18n';
import { audioManager } from '../systems/audioManager';
import { gameState } from '../systems/gameState';
import { inputBridge } from '../systems/inputBridge';
import { createPokemonInstance, healParty } from '../systems/progression';
import { PhaserVisualNovelStage } from '../systems/VisualNovelStage';
import { overlayManager } from '../ui/OverlayManager';
import type { Direction } from '../types';

const TILE_SIZE = 40;

const TILE_COLORS: Record<TileKind, number> = {
  grass: 0x59a653,
  tall_grass: 0x387d3c,
  path: 0xd9c28f,
  water: 0x2d74c4,
  tree: 0x214e2a,
  wall: 0x3b475e,
  floor_wood: 0xb98d5e,
  floor_lab: 0xd7e1ed,
  floor_gym: 0x62a95c,
  floor_sand: 0xdcb97b,
  floor_ice: 0xcbe8f6,
  floor_dark: 0x2e2545,
  floor_marble: 0xdde3ee,
  sand: 0xe6c88a,
  snow: 0xeaf4fc,
  sandstone: 0x9c6638,
  ice_wall: 0x7db9de,
  castle_wall: 0x475569,
  cactus: 0xe6c88a,
  door: 0xf59e0b,
  roof_red: 0xb84a39,
  roof_blue: 0x2563eb,
  roof_green: 0x15803d,
  roof_amber: 0xc26d27,
  roof_purple: 0x6d28d9,
  carpet: 0x7c3aed,
  table: 0x94a3b8,
  bed: 0xe11d48,
  heal_pad: 0x10b981,
  pc_terminal: 0x1e293b,
  sign: 0x92400e,
  flower: 0x60b657,
  pillar: 0x64748b,
};

interface NpcEntity {
  data: MapNpc;
  sprite?: Phaser.GameObjects.Sprite;
  label?: Phaser.GameObjects.Text;
}

export class OverworldScene extends Phaser.Scene {
  private mapData!: GameMapData;
  private playerSprite!: Phaser.GameObjects.Sprite;
  private npcEntities: NpcEntity[] = [];
  private isMoving = false;
  private isCutsceneActive = false;
  private stepAdvance?: () => void;
  private vnStage?: PhaserVisualNovelStage;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys?: Record<string, Phaser.Input.Keyboard.Key>;
  private unsubAction?: () => void;
  private unsubLang?: () => void;

  constructor() {
    super({ key: 'OverworldScene' });
  }

  public create(): void {
    const st = gameState.getState();
    this.mapData = getMap(st.currentMapId);
    this.isMoving = false;
    this.isCutsceneActive = false;
    this.npcEntities = [];

    this.cameras.main.setBackgroundColor('#0b1322');
    this.cameras.main.fadeIn(260, 0, 0, 0);

    audioManager.playBgm(this.mapData.bgmTrackId);
    inputBridge.setTouchControlsVisible(true);
    overlayManager.setHudVisible(true, this.getLocalizedMapName());
    overlayManager.setFastTravelHandler((mapId, x, y, lbl) => {
      overlayManager.showToast(t('fastTravelArrivedToast', { dest: lbl }), 2000);
      this.transitionToMap(mapId, x, y, 'down');
    });

    this.renderTileMap();
    this.spawnNpcs();
    this.spawnPlayer();

    // Camera follows player cleanly inside map bounds
    const worldW = this.mapData.width * TILE_SIZE;
    const worldH = this.mapData.height * TILE_SIZE;
    this.cameras.main.setBounds(0, 0, worldW, worldH);
    this.cameras.main.startFollow(this.playerSprite, true, 0.14, 0.14);

    this.vnStage = new PhaserVisualNovelStage(this, 50);

    // Keyboard controls
    this.cursors = this.input.keyboard?.createCursorKeys();
    this.keys = {
      W: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      Z: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.Z),
      ENTER: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      SPACE: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      M: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.M),
      P: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.P),
      ESC: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ESC),
      X: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.X),
    };

    const handleInteract = () => {
      if (overlayManager.isModalOpen()) return;
      if (this.stepAdvance) {
        const fn = this.stepAdvance;
        this.stepAdvance = undefined;
        fn();
        return;
      }
      if (!this.isCutsceneActive && !this.isMoving) {
        this.tryInteractFacingTile();
      }
    };

    this.keys.ENTER.on('down', handleInteract);
    this.keys.SPACE.on('down', handleInteract);
    this.keys.Z.on('down', handleInteract);
    this.keys.M.on('down', () => {
      if (!this.isCutsceneActive && !overlayManager.isModalOpen()) overlayManager.openMap();
    });
    this.keys.P.on('down', () => {
      if (!this.isCutsceneActive && !overlayManager.isModalOpen()) overlayManager.openParty();
    });
    this.keys.ESC.on('down', () => {
      if (!this.isCutsceneActive && !overlayManager.isModalOpen()) overlayManager.openSettings();
    });
    this.keys.X.on('down', () => {
      if (!this.isCutsceneActive && !overlayManager.isModalOpen()) overlayManager.openSettings();
    });

    this.unsubAction = inputBridge.onAction((btn) => {
      if (btn === 'a') handleInteract();
      if (btn === 'menu' && !this.isCutsceneActive) overlayManager.toggleSettings();
      if (btn === 'b' && overlayManager.isModalOpen()) overlayManager.closeModal();
    });

    this.unsubLang = onLanguageChange(() => {
      overlayManager.setHudVisible(true, this.getLocalizedMapName());
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubAction?.();
      this.unsubLang?.();
      overlayManager.setFastTravelHandler(undefined);
      overlayManager.hideDialogue();
      this.vnStage?.destroy();
    });
  }

  private getTileAt(x: number, y: number): TileKind {
    const ch = this.mapData.rows[y]?.[x] ?? '#';
    return this.mapData.legend[ch] ?? 'grass';
  }

  private getLocalizedMapName(): string {
    return getLanguage() === 'en' ? this.mapData.nameEn : this.mapData.nameId;
  }

  private renderTileMap(): void {
    const g = this.add.graphics();
    for (let y = 0; y < this.mapData.height; y++) {
      for (let x = 0; x < this.mapData.width; x++) {
        const tile = this.getTileAt(x, y);
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;

        g.fillStyle(TILE_COLORS[tile] ?? 0x59a653, 1);
        g.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        if (tile === 'grass' || tile === 'floor_gym') {
          g.fillStyle(0x69b860, 0.45);
          if ((x + y) % 2 === 0) g.fillRect(px + 6, py + 8, 4, 4);
          g.fillRect(px + 24, py + 26, 4, 4);
        } else if (tile === 'flower') {
          g.fillStyle(0xfef08a, 1);
          g.fillCircle(px + 12, py + 14, 4);
          g.fillStyle(0xf472b6, 1);
          g.fillCircle(px + 28, py + 26, 4);
        } else if (tile === 'tall_grass') {
          g.fillStyle(0x235c28, 1);
          for (let blade = 0; blade < 4; blade++) {
            g.fillRect(px + 5 + blade * 9, py + 10, 4, 18);
          }
          g.fillStyle(0x64b358, 1);
          for (let blade = 0; blade < 4; blade++) {
            g.fillRect(px + 7 + blade * 9, py + 8, 3, 12);
          }
        } else if (tile === 'tree') {
          g.fillStyle(0x16391d, 1);
          g.fillCircle(px + TILE_SIZE / 2, py + TILE_SIZE / 2 - 2, 16);
          g.fillStyle(0x2e6e36, 1);
          g.fillCircle(px + TILE_SIZE / 2 - 3, py + TILE_SIZE / 2 - 6, 11);
        } else if (tile === 'water') {
          g.fillStyle(0x60a5fa, 0.55);
          g.fillRect(px + 6, py + 12, 14, 3);
          g.fillRect(px + 18, py + 26, 14, 3);
        } else if (tile === 'path') {
          g.lineStyle(1, 0xc4ab76, 0.45);
          g.strokeRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        } else if (
          tile === 'roof_red' ||
          tile === 'roof_blue' ||
          tile === 'roof_green' ||
          tile === 'roof_amber' ||
          tile === 'roof_purple'
        ) {
          g.fillStyle(0x0f172a, 0.25);
          g.fillRect(px, py + TILE_SIZE - 6, TILE_SIZE, 6);
        } else if (tile === 'ice_wall' || tile === 'castle_wall') {
          g.fillStyle(tile === 'ice_wall' ? 0xbae6fd : 0x334155, 1);
          g.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        } else if (tile === 'floor_ice' || tile === 'snow') {
          g.fillStyle(0xffffff, 0.55);
          if ((x + y) % 2 === 0) g.fillRect(px + 8, py + 10, 8, 3);
        } else if (tile === 'floor_marble') {
          g.lineStyle(1, 0xb6c2d6, 0.65);
          g.strokeRect(px, py, TILE_SIZE, TILE_SIZE);
        } else if (tile === 'sand' || tile === 'floor_sand') {
          g.fillStyle(0xcfa664, 0.55);
          if ((x + y) % 2 === 0) g.fillRect(px + 8, py + 14, 12, 2);
          g.fillRect(px + 20, py + 28, 10, 2);
        } else if (tile === 'sandstone') {
          g.fillStyle(0x7c4a24, 1);
          g.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          g.fillStyle(0xb57a45, 1);
          g.fillRect(px + 4, py + 4, TILE_SIZE - 8, 10);
        } else if (tile === 'cactus') {
          g.fillStyle(0x2f7d40, 1);
          g.fillRect(px + 16, py + 6, 8, 28);
          g.fillRect(px + 9, py + 14, 7, 6);
          g.fillRect(px + 9, py + 10, 4, 8);
          g.fillRect(px + 24, py + 18, 7, 6);
          g.fillRect(px + 27, py + 12, 4, 10);
        } else if (tile === 'pc_terminal') {
          g.fillStyle(0x475569, 1);
          g.fillRect(px + 6, py + 4, TILE_SIZE - 12, TILE_SIZE - 6);
          g.fillStyle(0x38bdf8, 1);
          g.fillRect(px + 10, py + 8, TILE_SIZE - 20, 14);
          g.fillStyle(0x94a3b8, 1);
          g.fillRect(px + 10, py + 26, TILE_SIZE - 20, 4);
        } else if (tile === 'door') {
          g.fillStyle(0x78350f, 1);
          g.fillRect(px + 8, py + 4, TILE_SIZE - 16, TILE_SIZE - 6);
          g.fillStyle(0xfef08a, 1);
          g.fillCircle(px + TILE_SIZE - 12, py + TILE_SIZE / 2, 3);
        } else if (tile === 'floor_lab') {
          g.lineStyle(1, 0xb8c7da, 0.7);
          g.strokeRect(px, py, TILE_SIZE, TILE_SIZE);
        } else if (tile === 'bed') {
          g.fillStyle(0xf8fafc, 1);
          g.fillRect(px + 4, py + 4, TILE_SIZE - 8, 12);
          g.fillStyle(0xbe123c, 1);
          g.fillRect(px + 4, py + 16, TILE_SIZE - 8, TILE_SIZE - 20);
        } else if (tile === 'heal_pad') {
          g.fillStyle(0x34d399, 1);
          g.fillCircle(px + TILE_SIZE / 2, py + TILE_SIZE / 2, 13);
          g.fillStyle(0xffffff, 1);
          g.fillRect(px + TILE_SIZE / 2 - 2, py + 12, 4, 16);
          g.fillRect(px + 12, py + TILE_SIZE / 2 - 2, 16, 4);
        } else if (tile === 'sign') {
          g.fillStyle(0x78350f, 1);
          g.fillRect(px + 8, py + 8, TILE_SIZE - 16, 18);
          g.fillRect(px + 17, py + 26, 6, 10);
        } else if (tile === 'pillar') {
          g.fillStyle(0xcbd5e1, 1);
          g.fillRect(px + 8, py + 4, TILE_SIZE - 16, TILE_SIZE - 8);
        } else if (tile === 'table') {
          g.fillStyle(0xe2e8f0, 1);
          g.fillRect(px + 2, py + 4, TILE_SIZE - 4, TILE_SIZE - 8);
          if (this.mapData.id === 'dito_lab' && y === 3 && x >= 5 && x <= 7) {
            g.fillStyle(0xef4444, 1);
            g.fillCircle(px + TILE_SIZE / 2, py + TILE_SIZE / 2 - 2, 6);
            g.fillStyle(0xffffff, 1);
            g.fillRect(px + TILE_SIZE / 2 - 6, py + TILE_SIZE / 2 - 2, 12, 6);
            g.lineStyle(1.5, 0x0f172a, 1);
            g.strokeCircle(px + TILE_SIZE / 2, py + TILE_SIZE / 2 - 2, 6);
          }
        }
      }
    }

    if (this.mapData.id === 'verdant_town') {
      this.addMapSign(3.5, 2.2, 'VERDANT GYM');
      this.addMapSign(17, 2.2, 'PROF. DITO LAB');
      this.addMapSign(4.5, 7.2, 'HOME');
      this.addMapSign(10.5, 0.5, '↑ EVERLIGHT ROUTE 1');
    } else if (this.mapData.id === 'everlight_route_1') {
      this.addMapSign(9.5, 0.5, '↑ EVERLIGHT PLAINS');
      this.addMapSign(9.5, 15.2, '↓ VERDANT TOWN');
    } else if (this.mapData.id === 'everlight_plains') {
      this.addMapSign(9.5, 0.5, '↑ DUNECREST CITY');
      this.addMapSign(9.5, 15.2, '↓ EVERLIGHT ROUTE 1');
    } else if (this.mapData.id === 'dunecrest_city') {
      this.addMapSign(10.5, 0.5, '↑ SOLARIS CITY (GYM 3)');
      this.addMapSign(4.5, 2.2, 'DUNECREST GYM (GROUND)');
      this.addMapSign(16.5, 2.2, 'OASIS CENTER & MART');
      this.addMapSign(10.5, 15.2, '↓ EVERLIGHT PLAINS');
    } else if (this.mapData.id === 'solaris_city') {
      this.addMapSign(9.5, 0.5, '↑ CORALBAY CITY (GYM 4)');
      this.addMapSign(3.5, 2.2, 'SOLARIS GYM (ELECTRIC)');
    } else if (this.mapData.id === 'coralbay_city') {
      this.addMapSign(9.5, 0.5, '↑ NOCTURNE CITY (GYM 5)');
      this.addMapSign(3.5, 2.2, 'CORALBAY GYM (WATER)');
    } else if (this.mapData.id === 'nocturne_city') {
      this.addMapSign(9.5, 0.5, '↑ FROSTPEAK CITY (GYM 6)');
      this.addMapSign(3.5, 2.2, 'NOCTURNE GYM (GHOST)');
    } else if (this.mapData.id === 'frostpeak_city') {
      this.addMapSign(9.5, 0.5, '↑ HANAMORI CITY (GYM 7)');
      this.addMapSign(3.5, 2.2, 'FROSTPEAK GYM (ICE)');
    } else if (this.mapData.id === 'hanamori_city') {
      this.addMapSign(9.5, 0.5, '↑ KINGSGUARD CITY (GYM 8)');
      this.addMapSign(3.5, 2.2, 'HANAMORI GYM (PSYCHIC)');
    } else if (this.mapData.id === 'kingsguard_city') {
      this.addMapSign(9.5, 0.5, '↑ AETHERIA POKÉMON LEAGUE');
      this.addMapSign(3.5, 2.2, 'KINGSGUARD GYM (DRAGON)');
    } else if (this.mapData.id === 'aetheria_league') {
      this.addMapSign(9.5, 0.5, '↑ SKYBOUND PILLAR (RAYQUAZA)');
    }
  }

  private addMapSign(tileX: number, tileY: number, text: string): void {
    this.add
      .text(tileX * TILE_SIZE, tileY * TILE_SIZE, text, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#fef9c3',
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(15);
  }

  private spawnNpcs(): void {
    const dirFrameMap: Record<Direction, number> = { down: 0, left: 3, right: 6, up: 9 };
    for (const npc of this.mapData.npcs) {
      // Non-character interactables (starter table, diary, map sign, PC terminal) don't need a human sprite
      if (
        npc.kind === 'starter_table' ||
        npc.kind === 'sign_map' ||
        npc.kind === 'diary_save' ||
        npc.kind === 'pc_terminal'
      ) {
        this.npcEntities.push({ data: npc });
        continue;
      }

      if (npc.kind === 'legendary_rayquaza' && this.textures.exists('pkmn_rayquaza_front')) {
        const ray = this.add
          .sprite(npc.x * TILE_SIZE + TILE_SIZE / 2, npc.y * TILE_SIZE + TILE_SIZE / 2 - 12, 'pkmn_rayquaza_front')
          .setScale(1.1)
          .setDepth(15);
        this.tweens.add({ targets: ray, y: ray.y - 8, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        const displayName = getLanguage() === 'en' ? npc.nameEn : npc.nameId;
        const label = this.add
          .text(ray.x, ray.y - 44, displayName, {
            fontFamily: 'Segoe UI, sans-serif',
            fontSize: '11px',
            fontStyle: 'bold',
            color: '#fef08a',
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            padding: { x: 5, y: 2 },
          })
          .setOrigin(0.5)
          .setDepth(22);
        this.npcEntities.push({ data: npc, sprite: ray, label });
        continue;
      }

      const sheetKey = `${npc.characterId}_chibi_sheet`;
      const texKey = this.textures.exists(sheetKey) ? sheetKey : 'healer_chibi_sheet';
      const sprite = this.add
        .sprite(
          npc.x * TILE_SIZE + TILE_SIZE / 2,
          npc.y * TILE_SIZE + TILE_SIZE / 2 - 6,
          texKey,
          dirFrameMap[npc.facing]
        )
        .setScale(1.15)
        .setDepth(10 + npc.y);

      const displayName = getLanguage() === 'en' ? npc.nameEn : npc.nameId;
      const label = this.add
        .text(sprite.x, sprite.y - 26, displayName, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#e0f2fe',
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          padding: { x: 4, y: 1 },
        })
        .setOrigin(0.5)
        .setDepth(20);

      this.npcEntities.push({ data: npc, sprite, label });
    }
  }

  private spawnPlayer(): void {
    const st = gameState.getState();
    const charId = st.appearance === 'female' ? 'player_female' : 'player_male';
    const sheetKey = `${charId}_chibi_sheet`;
    const dirFrameMap: Record<Direction, number> = { down: 0, left: 3, right: 6, up: 9 };

    this.playerSprite = this.add
      .sprite(
        st.playerTileX * TILE_SIZE + TILE_SIZE / 2,
        st.playerTileY * TILE_SIZE + TILE_SIZE / 2 - 6,
        sheetKey,
        dirFrameMap[st.playerFacing]
      )
      .setScale(1.18)
      .setDepth(10 + st.playerTileY);
  }

  public update(): void {
    if (this.isMoving || this.isCutsceneActive || overlayManager.isModalOpen() || overlayManager.isDialogueOpen()) {
      return;
    }

    let dir: Direction | null = null;
    if (this.cursors?.up.isDown || this.keys?.W.isDown || inputBridge.virtual.up) dir = 'up';
    else if (this.cursors?.down.isDown || this.keys?.S.isDown || inputBridge.virtual.down) dir = 'down';
    else if (this.cursors?.left.isDown || this.keys?.A.isDown || inputBridge.virtual.left) dir = 'left';
    else if (this.cursors?.right.isDown || this.keys?.D.isDown || inputBridge.virtual.right) dir = 'right';

    if (dir) {
      this.tryMove(dir);
    }
  }

  private tryMove(dir: Direction): void {
    const st = gameState.getState();
    st.playerFacing = dir;
    const charId = st.appearance === 'female' ? 'player_female' : 'player_male';
    const sheetKey = `${charId}_chibi_sheet`;
    const dirFrameMap: Record<Direction, number> = { down: 0, left: 3, right: 6, up: 9 };

    const dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    const dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
    const nx = st.playerTileX + dx;
    const ny = st.playerTileY + dy;

    if (nx < 0 || ny < 0 || nx >= this.mapData.width || ny >= this.mapData.height) {
      this.playerSprite.setFrame(dirFrameMap[dir]);
      return;
    }

    const warp = this.mapData.warps.find((w) => w.x === nx && w.y === ny);
    const tile = this.getTileAt(nx, ny);

    if (warp && warp.requiresStarter && st.party.length === 0) {
      this.playerSprite.setFrame(dirFrameMap[dir]);
      this.showSimpleMessage(null, t('needStarterWarning'));
      return;
    }

    const blockingNpc = this.npcEntities.find((n) => n.sprite && n.data.x === nx && n.data.y === ny);
    if (blockingNpc || (SOLID_TILES.has(tile) && !warp)) {
      this.playerSprite.setFrame(dirFrameMap[dir]);
      return;
    }

    this.isMoving = true;
    const animKey = `${sheetKey}_walk_${dir}`;
    if (this.anims.exists(animKey)) {
      this.playerSprite.play(animKey, true);
    }

    st.playerTileX = nx;
    st.playerTileY = ny;

    this.tweens.add({
      targets: this.playerSprite,
      x: nx * TILE_SIZE + TILE_SIZE / 2,
      y: ny * TILE_SIZE + TILE_SIZE / 2 - 6,
      duration: 150,
      ease: 'Linear',
      onComplete: () => {
        this.isMoving = false;
        this.playerSprite.stop();
        this.playerSprite.setFrame(dirFrameMap[dir]);
        this.playerSprite.setDepth(10 + ny);

        if (warp) {
          this.transitionToMap(warp.targetMapId, warp.targetX, warp.targetY, warp.targetFacing);
          return;
        }

        if (tile === 'tall_grass') {
          audioManager.playSfx('grass');
          this.checkWildEncounter();
        }
      },
    });
  }

  private transitionToMap(targetMapId: string, tx: number, ty: number, facing: Direction): void {
    const st = gameState.getState();
    st.currentMapId = targetMapId;
    st.playerTileX = tx;
    st.playerTileY = ty;
    st.playerFacing = facing;
    audioManager.playSfx('door');
    this.isCutsceneActive = true;

    this.cameras.main.fadeOut(180, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.restart();
    });
  }

  private checkWildEncounter(): void {
    const st = gameState.getState();
    const table = this.mapData.wildEncounters;
    if (st.party.length === 0 || !table || table.length === 0) return;
    if (Math.random() > 0.22) return;

    const totalWeight = table.reduce((acc, e) => acc + e.weight, 0);
    let roll = Math.random() * totalWeight;
    let chosen = table[0];
    for (const entry of table) {
      roll -= entry.weight;
      if (roll <= 0) {
        chosen = entry;
        break;
      }
    }

    const level = Phaser.Math.Between(chosen.minLevel, chosen.maxLevel);
    const wildPokemon = createPokemonInstance(chosen.speciesId, level);
    this.launchBattle({ isWild: true, wildPokemon });
  }

  private tryInteractFacingTile(): void {
    const st = gameState.getState();
    const dx = st.playerFacing === 'left' ? -1 : st.playerFacing === 'right' ? 1 : 0;
    const dy = st.playerFacing === 'up' ? -1 : st.playerFacing === 'down' ? 1 : 0;
    const fx = st.playerTileX + dx;
    const fy = st.playerTileY + dy;

    // Check Starter Table (x=5..7, y=3 in Professor Dito's Lab)
    if (this.mapData.id === 'dito_lab' && fy === 3 && fx >= 5 && fx <= 7) {
      this.handleStarterTableInteraction();
      return;
    }

    const npc = this.npcEntities.find((n) => n.data.x === fx && n.data.y === fy);
    if (!npc) return;

    this.interactWithNpc(npc.data);
  }

  private say(speaker: string | null, text: string): Promise<void> {
    return new Promise((resolve) => {
      const done = () => {
        this.stepAdvance = undefined;
        resolve();
      };
      this.stepAdvance = done;
      overlayManager.showDialogue(speaker, text, undefined, done);
    });
  }

  private askChoice(speaker: string | null, text: string, choices: Array<{ label: string; value: string }>): Promise<string> {
    return new Promise((resolve) => {
      this.stepAdvance = undefined;
      overlayManager.showDialogue(speaker, text, choices, (val) => {
        resolve(val ?? choices[0].value);
      });
    });
  }

  private async showSimpleMessage(speaker: string | null, text: string): Promise<void> {
    this.isCutsceneActive = true;
    await this.say(speaker, text);
    overlayManager.hideDialogue();
    this.isCutsceneActive = false;
  }

  private async interactWithNpc(npc: MapNpc): Promise<void> {
    const st = gameState.getState();
    const displayName = getLanguage() === 'en' ? npc.nameEn : npc.nameId;
    this.isCutsceneActive = true;

    if (npc.kind === 'sign_map') {
      this.isCutsceneActive = false;
      overlayManager.openMap();
      return;
    }

    if (npc.kind === 'mart_clerk') {
      this.isCutsceneActive = false;
      overlayManager.openShop();
      return;
    }

    if (npc.kind === 'pc_terminal') {
      this.isCutsceneActive = false;
      overlayManager.openPcBox();
      return;
    }

    if (npc.kind === 'diary_save') {
      gameState.saveToStorage();
      const lines = getLanguage() === 'en' ? npc.dialogueEn : npc.dialogueId;
      for (const line of lines ?? []) {
        await this.say(displayName, line);
      }
      overlayManager.hideDialogue();
      overlayManager.showToast(t('gameSavedToast'));
      this.isCutsceneActive = false;
      return;
    }

    if (npc.kind === 'healer') {
      healParty(st.party);
      audioManager.playSfx('heal');
      await this.say(displayName, t('healerRestored'));
      overlayManager.hideDialogue();
      overlayManager.renderHud();
      this.isCutsceneActive = false;
      return;
    }

    if (npc.kind === 'starter_table') {
      this.isCutsceneActive = false;
      this.handleStarterTableInteraction();
      return;
    }

    if (npc.kind === 'story_dito') {
      // Standard Lab dialogue uses Professor Dito's CHIBI visual novel sprite (Part 2.5!)
      this.vnStage?.enter('dito', { variant: 'fullbody', slot: 'center', mirrored: false });
      if (!st.storyFlags.starterChosen) {
        await this.say('Professor Dito', t('ditoLabWelcome1'));
        await this.say('Professor Dito', t('ditoLabWelcome2'));
      } else if (!st.storyFlags.ditoOpeningBattleDone) {
        this.vnStage?.clear();
        await this.runDitoLabAmbushCutscene();
        return;
      } else {
        await this.say('Professor Dito', t('ditoLabAfterAmbush2'));
        await this.say('Professor Dito', t('ditoLabAfterAmbush3'));
      }
      this.vnStage?.exit('dito');
      overlayManager.hideDialogue();
      this.isCutsceneActive = false;
      return;
    }

    if (npc.kind === 'boss_alvaro') {
      await this.runAlvaroConfrontationCutscene();
      return;
    }

    if (npc.kind === 'rival_michael') {
      await this.runTrainerEncounter('rival_michael_route1', 'michael');
      return;
    }

    if (npc.kind === 'gym_kenny_eci') {
      await this.runTrainerEncounter('verdant_gym_kenny_eci', 'kenny', 'eci');
      return;
    }

    if (npc.kind === 'shattered_scout') {
      await this.runTrainerEncounter('shattered_plains_scout', 'shattered_grunt');
      return;
    }

    if (npc.kind === 'gym_fidel') {
      await this.runTrainerEncounter('dunecrest_gym_fidel', 'fidel');
      return;
    }

    if (npc.kind === 'trainer_battle' && npc.trainerId) {
      await this.runTrainerEncounter(npc.trainerId, npc.characterId);
      return;
    }

    if (npc.kind === 'legendary_rayquaza') {
      if (st.party.length === 0) {
        await this.say(null, t('needStarterWarning'));
        overlayManager.hideDialogue();
        this.isCutsceneActive = false;
        return;
      }
      audioManager.playBgm('fan_vs_legendary');
      await this.say('Rayquaza', t('rayquazaEncounterMsg'));
      overlayManager.hideDialogue();
      this.isCutsceneActive = false;
      st.storyFlags.rayquazaEncountered = true;
      const rayquaza = createPokemonInstance('rayquaza', 70);
      this.launchBattle({ isWild: true, wildPokemon: rayquaza });
      return;
    }

    const lines = getLanguage() === 'en' ? npc.dialogueEn : npc.dialogueId;
    for (const line of lines ?? []) {
      await this.say(displayName, line);
    }
    overlayManager.hideDialogue();
    this.isCutsceneActive = false;
  }

  private async runTrainerEncounter(trainerId: string, charA: string, charB?: string): Promise<void> {
    const st = gameState.getState();
    if (st.party.length === 0) {
      await this.say(null, t('needStarterWarning'));
      overlayManager.hideDialogue();
      this.isCutsceneActive = false;
      return;
    }

    const trainer = getTrainer(trainerId);
    const alreadyDefeated = st.defeatedTrainers.includes(trainer.id);

    if (charB) {
      this.vnStage?.enter(charA, { variant: 'fullbody', slot: 'left', mirrored: false });
      this.vnStage?.enter(charB, { variant: 'fullbody', slot: 'right', mirrored: true });
    } else {
      this.vnStage?.enter(charA, { variant: 'fullbody', slot: 'center' });
    }

    // Rematch mode: showcases live Dynamic Trainer Level recalculation against current party!
    if (alreadyDefeated) {
      const choice = await this.askChoice(
        trainer.name,
        t('rematchPrompt', { trainer: trainer.name }),
        [
          { label: t('rematchYes'), value: 'yes' },
          { label: t('rematchNo'), value: 'no' },
        ]
      );
      if (choice !== 'yes') {
        this.vnStage?.clear();
        overlayManager.hideDialogue();
        this.isCutsceneActive = false;
        return;
      }
    } else {
      const introLines = getLanguage() === 'en' ? trainer.introDialogueEn : trainer.introDialogueId;
      for (const line of introLines) {
        await this.say(trainer.name, line);
      }
    }

    this.vnStage?.clear();
    overlayManager.hideDialogue();
    this.isCutsceneActive = false;
    this.launchBattle({ isWild: false, trainerId: trainer.id });
  }

  private handleStarterTableInteraction(): void {
    const st = gameState.getState();
    if (st.storyFlags.starterChosen) {
      this.showSimpleMessage('Professor Dito', t('ditoLabAfterAmbush3'));
      return;
    }

    overlayManager.openStarterPicker((speciesId) => {
      const starter = createPokemonInstance(speciesId, 5);
      st.party.push(starter);
      st.storyFlags.starterChosen = true;
      st.storyFlags.starterSpeciesId = speciesId;
      st.pokedexSeen.push(speciesId);
      st.pokedexCaught.push(speciesId);
      gameState.saveToStorage();
      audioManager.playSfx('level_up');
      overlayManager.renderHud();
      overlayManager.showToast(t('starterPickedToast', { species: getSpecies(speciesId).name }), 3200);

      // Launch the Opening Shattered Ambush alongside Professor Dito!
      this.runDitoLabAmbushCutscene();
    });
  }

  private async runDitoLabAmbushCutscene(): Promise<void> {
    this.isCutsceneActive = true;
    audioManager.playBgm('fan_shattered_encounter');

    // Professor Dito enters using his ORIGINAL FULL-BODY animated sprite (Part 2.5!)
    this.vnStage?.enter('dito', { variant: 'fullbody', slot: 'left', mirrored: false, highlighted: true });
    this.vnStage?.enter('shattered_grunt', { variant: 'fullbody', slot: 'right', mirrored: true, highlighted: false });

    await this.say(null, t('ditoLabPostStarter1'));
    this.vnStage?.focusSpeaker('dito');
    await this.say('Professor Dito', t('ditoLabPostStarter2'));
    await this.say('Professor Dito', t('ditoLabPostStarter3'));

    this.vnStage?.clear();
    overlayManager.hideDialogue();
    this.isCutsceneActive = false;

    this.launchBattle({ isWild: false, trainerId: 'shattered_lab_raid' });
  }

  /**
   * Part 2.5 Multi-Character Visual Novel Cutscene Showcase:
   * Professor Dito (left) vs Alvaro (right) with enter/exit, horizontal movement,
   * non-destructive horizontal mirroring, orientation restoration, and speaker focus!
   */
  private async runAlvaroConfrontationCutscene(): Promise<void> {
    const st = gameState.getState();
    if (st.party.length === 0) {
      await this.showSimpleMessage(null, t('needStarterWarning'));
      return;
    }

    this.isCutsceneActive = true;
    audioManager.playBgm('fan_shattered_encounter');

    await this.say(null, t('alvaroCutscene1'));

    // Alvaro enters center using ORIGINAL FULL-BODY animated sprite, then glides right!
    this.vnStage?.enter('alvaro', { variant: 'fullbody', slot: 'center', mirrored: false, highlighted: true });
    await this.say('Alvaro', t('alvaroCutscene2'));

    // Move Alvaro to right and non-destructively mirror him toward Professor Dito on the left!
    this.vnStage?.moveHorizontal('alvaro', 'right');
    this.vnStage?.setMirrored('alvaro', true);
    this.vnStage?.enter('dito', { variant: 'fullbody', slot: 'left', mirrored: false, highlighted: true });
    this.vnStage?.focusSpeaker('dito');
    await this.say('Professor Dito', t('alvaroCutscene3'));

    this.vnStage?.focusSpeaker('alvaro');
    await this.say('Alvaro', t('alvaroCutscene4'));

    // Restore Alvaro's original orientation cleanly before battle transition
    this.vnStage?.restoreOrientation('alvaro');
    await this.say('Alvaro', t('alvaroCutscene5'));

    this.vnStage?.clear();
    overlayManager.hideDialogue();
    this.isCutsceneActive = false;

    this.launchBattle({ isWild: false, trainerId: 'alvaro_route1' });
  }

  private launchBattle(params: {
    isWild: boolean;
    wildPokemon?: ReturnType<typeof createPokemonInstance>;
    trainerId?: string;
  }): void {
    this.isCutsceneActive = true;
    audioManager.playSfx('ui_confirm');
    this.cameras.main.flash(220, 255, 255, 255);
    this.time.delayedCall(260, () => {
      this.scene.start('BattleScene', params);
    });
  }
}
