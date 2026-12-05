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

// Load persisted language & audio settings safely (iframe-safe even if localStorage is restricted)
loadSettings();
inputBridge.initDomControls();

function hideBootFallback(): void {
  const el = document.getElementById('boot-fallback');
  if (el) el.classList.add('ready');
}

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 960,
  height: 640,
  backgroundColor: '#02120d',
  pixelArt: true,
  roundPixels: true,
  render: {
    antialias: false,
    failIfMajorPerformanceCaveat: false,
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  callbacks: {
    postBoot: () => {
      hideBootFallback();
    },
  },
  scene: [BootScene, TitleScene, PrologueScene, OverworldScene, BattleScene],
};

let game: Phaser.Game;
try {
  game = new Phaser.Game(config);
} catch {
  // Fallback cleanly to 2D Canvas renderer if WebGL context creation fails
  game = new Phaser.Game({ ...config, type: Phaser.CANVAS });
}

overlayManager.init(() => {
  game.scene.getScenes(true).forEach((s) => s.scene.stop());
  game.scene.start('TitleScene');
});
