import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import {
  buildParallaxBackground,
  drawVillageHut,
  drawPalmTree,
  drawSugarcaneClump,
  drawTraditionalLamp,
  drawWindmill
} from '../effects/EnvironmentPainter.js';
import { Particles } from '../effects/Particles.js';
import { NPC } from '../entities/NPC.js';
import { audio } from '../systems/AudioSystem.js';

export class VictoryScene extends Phaser.Scene {
  constructor() {
    super('VictoryScene');
  }

  create() {
    audio.setMood('victory');
    audio.playVictory();
    buildParallaxBackground(this, GAME_WIDTH, GAME_HEIGHT, 'golden');

    // Radiant golden meadow ground
    const g = this.add.graphics().setDepth(-2);
    g.fillStyle(0x457d34, 1);
    g.fillRect(0, GAME_HEIGHT - 135, GAME_WIDTH, 135);
    g.fillStyle(0xffd25e, 0.55);
    g.fillRect(0, GAME_HEIGHT - 135, GAME_WIDTH, 24);

    // Restored festive Pongal village!
    drawVillageHut(this, 220, GAME_HEIGHT - 115, 0.92, true).setDepth(3);
    drawVillageHut(this, 1060, GAME_HEIGHT - 115, 0.92, true).setDepth(3);
    drawWindmill(this, 420, GAME_HEIGHT - 120, 0.85).setDepth(1);
    drawPalmTree(this, 90, GAME_HEIGHT - 105, 190, 20).setDepth(2);
    drawPalmTree(this, 1185, GAME_HEIGHT - 105, 195, -20).setDepth(2);
    drawSugarcaneClump(this, 360, GAME_HEIGHT - 96, 155, 5, true).setDepth(4);
    drawSugarcaneClump(this, 920, GAME_HEIGHT - 96, 155, 5, true).setDepth(4);

    // Glowing brass lamps lined across the celebration courtyard!
    [160, 310, 480, 640, 800, 970, 1120].forEach((lx) => {
      drawTraditionalLamp(this, lx, GAME_HEIGHT - 92, true).container.setDepth(5);
    });

    // Happy NPCs and Sacred Cattle celebrating!
    this.npcs = [
      new NPC(this, 'elder', 495, GAME_HEIGHT - 102, { badge: '♪' }),
      new NPC(this, 'velli', 775, GAME_HEIGHT - 100, { badge: '♡' }),
      new NPC(this, 'farmer', 915, GAME_HEIGHT - 102, { badge: '✦' })
    ];
    this.npcs.forEach((n) => n.container.setDepth(6));

    // Ambient sparkles + periodic joyful festival bursts!
    this.ambient = Particles.createAmbientLayer(this, GAME_WIDTH, GAME_HEIGHT, 'golden');
    this.t = 0;
    this.burstTimer = 0.6;

    if (window.gameUI) window.gameUI.showVictory();
  }

  update(time, delta) {
    const dt = delta / 1000;
    this.t += dt;
    this.ambient.update(this.t, dt);
    this.npcs.forEach((n) => n.update(dt));
    this.burstTimer -= dt;
    if (this.burstTimer <= 0) {
      this.burstTimer = Phaser.Math.FloatBetween(0.75, 1.35);
      Particles.burst(
        this,
        Phaser.Math.Between(160, GAME_WIDTH - 160),
        Phaser.Math.Between(110, 340),
        [0xffe07d, 0x56f59a, 0xff9466, 0x80f0ff][Phaser.Math.Between(0, 3)],
        16,
        140
      );
    }
  }
}
