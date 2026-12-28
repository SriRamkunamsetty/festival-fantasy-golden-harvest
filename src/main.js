import Phaser from 'phaser';
import './styles/main.css';
import { GAME_WIDTH, GAME_HEIGHT } from './game/constants.js';
import { BootScene } from './game/scenes/BootScene.js';
import { PreloadScene } from './game/scenes/PreloadScene.js';
import { MenuScene } from './game/scenes/MenuScene.js';
import { GameScene } from './game/scenes/GameScene.js';
import { BossScene } from './game/scenes/BossScene.js';
import { VictoryScene } from './game/scenes/VictoryScene.js';
import { CityBuilderScene } from './game/scenes/CityBuilderScene.js';
import { UIManager } from './ui/UIManager.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game-root',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#1b0f07',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false
    }
  },
  render: {
    antialias: true,
    pixelArt: false,
    powerPreference: 'high-performance'
  },
  scene: [BootScene, PreloadScene, MenuScene, GameScene, BossScene, VictoryScene, CityBuilderScene]
};

const game = new Phaser.Game(config);
window.gameUI = new UIManager(game);
