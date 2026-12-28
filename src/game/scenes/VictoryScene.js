import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import {
  buildParallaxBackground,
  drawVillageHut,
  drawPalmTree,
  drawSugarcaneClump,
  drawTraditionalLamp,
  drawWindmill,
  drawWaterfallAnimated,
  drawMarigoldArch,
  drawVillageChicken,
  drawScarecrow
} from '../effects/EnvironmentPainter.js';
import { Particles } from '../effects/Particles.js';
import { NPC } from '../entities/NPC.js';
import { Player } from '../entities/Player.js';
import { audio } from '../systems/AudioSystem.js';

export class VictoryScene extends Phaser.Scene {
  constructor() {
    super('VictoryScene');
  }

  create() {
    audio.setMood('victory');
    audio.playVictory();
    buildParallaxBackground(this, GAME_WIDTH, GAME_HEIGHT, 'golden');

    // Cascading celebratory waterfall behind the temple valley
    drawWaterfallAnimated(this, 640, 220, 66, 390).setDepth(-5);

    // Radiant golden meadow ground
    const g = this.add.graphics().setDepth(-2);
    g.fillStyle(0x457d34, 1);
    g.fillRect(0, GAME_HEIGHT - 135, GAME_WIDTH, 135);
    g.fillStyle(0xffd25e, 0.55);
    g.fillRect(0, GAME_HEIGHT - 135, GAME_WIDTH, 24);

    // Swaying golden paddy horizon
    this.stalks = [];
    for (let x = 16; x < GAME_WIDTH; x += 26) {
      const stalk = this.add.line(x, GAME_HEIGHT - 122, 0, 0, 3, -Phaser.Math.Between(30, 52), 0xfacc15, 0.85)
        .setOrigin(0.5, 1).setLineWidth(2.4).setDepth(0);
      this.stalks.push({ stalk, phase: x * 0.04 });
    }

    // Restored festive Pongal village!
    drawVillageHut(this, 210, GAME_HEIGHT - 115, 0.92, true).setDepth(3);
    drawVillageHut(this, 1070, GAME_HEIGHT - 115, 0.92, true).setDepth(3);
    drawWindmill(this, 405, GAME_HEIGHT - 120, 0.85).setDepth(1);
    drawScarecrow(this, 315, GAME_HEIGHT - 108, 0.78).setDepth(2);
    drawPalmTree(this, 86, GAME_HEIGHT - 105, 195, 22).setDepth(2);
    drawPalmTree(this, 1190, GAME_HEIGHT - 105, 195, -22).setDepth(2);
    drawSugarcaneClump(this, 355, GAME_HEIGHT - 96, 155, 5, true).setDepth(4);
    drawSugarcaneClump(this, 925, GAME_HEIGHT - 96, 155, 5, true).setDepth(4);
    drawMarigoldArch(this, 640, GAME_HEIGHT - 96, 1.38).setDepth(4);
    drawVillageChicken(this, 560, GAME_HEIGHT - 96, 0.95).setDepth(7);
    drawVillageChicken(this, 730, GAME_HEIGHT - 96, 0.9).setDepth(7);

    // Glowing brass lamps lined across the celebration courtyard!
    [150, 290, 460, 640, 820, 990, 1130].forEach((lx) => {
      drawTraditionalLamp(this, lx, GAME_HEIGHT - 92, true).container.setDepth(5);
    });

    // Happy NPCs and sculpted Sacred White Bull celebrating!
    this.npcs = [
      new NPC(this, 'elder', 495, GAME_HEIGHT - 102, { badge: '♪' }),
      new NPC(this, 'velli', 795, GAME_HEIGHT - 98, { badge: '♡' }),
      new NPC(this, 'farmer', 910, GAME_HEIGHT - 102, { badge: '✦' })
    ];
    this.npcs.forEach((n) => n.container.setDepth(6));

    // Celebrating Aru raising the glowing emerald crystal skyward!
    this.aru = new Player(this, 640, GAME_HEIGHT - 134);
    this.aru.celebrating = true;
    this.aru.body.setAllowGravity(false);
    this.aru.triggerCast(0x54f096, 999);

    // Ambient sparkles + periodic joyful festival petal fireworks!
    this.ambient = Particles.createAmbientLayer(this, GAME_WIDTH, GAME_HEIGHT, 'golden');
    this.t = 0;
    this.burstTimer = 0.5;

    if (window.gameUI) window.gameUI.showVictory();
  }

  update(time, delta) {
    const dt = delta / 1000;
    this.t += dt;
    this.ambient.update(this.t, dt);
    this.npcs.forEach((n) => n.update(dt));
    for (const s of this.stalks) s.stalk.rotation = Math.sin(this.t * 2.1 + s.phase) * 0.14;
    if (this.aru) {
      this.aru.update(dt, { left: false, right: false, jumpJust: false, jumpHold: false });
    }
    this.burstTimer -= dt;
    if (this.burstTimer <= 0) {
      this.burstTimer = Phaser.Math.FloatBetween(0.65, 1.2);
      const bx = Phaser.Math.Between(140, GAME_WIDTH - 140);
      const by = Phaser.Math.Between(90, 320);
      const col = [0xffe07d, 0x56f59a, 0xff9466, 0x80f0ff, 0xff7da8][Phaser.Math.Between(0, 4)];
      Particles.pulseRing(this, bx, by, 72, col, 3);
      Particles.burst(this, bx, by, col, 18, 155);
    }
  }
}
