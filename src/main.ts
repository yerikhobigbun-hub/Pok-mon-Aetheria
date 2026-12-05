import Phaser from 'phaser';
import './style.css';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { PrologueScene } from './scenes/PrologueScene';
import { OverworldScene } from './scenes/OverworldScene';
import { BattleScene } from './scenes/BattleScene';
import { loadSettings } from './systems/settings';
import { inputBridge } from './systems/inputBridge';
import { overlayManager } from './ui/OverlayManager';

// Load persisted language & audio settings before booting Phaser
loadSettings();
inputBridge.initDomControls();

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 960,
  height: 640,
  backgroundColor: '#070b14',
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, TitleScene, PrologueScene, OverworldScene, BattleScene],
};

const game = new Phaser.Game(config);

overlayManager.init(() => {
  game.scene.getScenes(true).forEach((s) => s.scene.stop());
  game.scene.start('TitleScene');
});
