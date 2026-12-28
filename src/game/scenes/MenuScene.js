import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import {
  buildParallaxBackground,
  drawVillageHut,
  drawWindmill,
  drawPalmTree,
  drawSugarcaneClump,
  drawTraditionalLamp,
  drawWaterfallAnimated,
  drawVillageChicken,
  drawWoodenFence,
  drawScarecrow
} from '../effects/EnvironmentPainter.js';
import { Particles } from '../effects/Particles.js';
import { NPC } from '../entities/NPC.js';
import { audio } from '../systems/AudioSystem.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    audio.setMood('menu');
    buildParallaxBackground(this, GAME_WIDTH, GAME_HEIGHT, 'golden');

    // Warm painterly foreground meadow on the right
    const ground = this.add.graphics().setDepth(-2);
    ground.fillStyle(0x4a7531, 1);
    ground.fillRect(0, GAME_HEIGHT - 135, GAME_WIDTH, 135);
    ground.fillStyle(0xdca83b, 0.72);
    ground.fillEllipse(GAME_WIDTH * 0.72, GAME_HEIGHT - 96, 860, 110);
    ground.fillStyle(0x63993e, 1);
    ground.beginPath();
    ground.moveTo(0, GAME_HEIGHT - 110);
    ground.lineTo(GAME_WIDTH * 0.45, GAME_HEIGHT - 155);
    ground.lineTo(GAME_WIDTH * 0.85, GAME_HEIGHT - 112);
    ground.lineTo(GAME_WIDTH, GAME_HEIGHT - 138);
    ground.lineTo(GAME_WIDTH, GAME_HEIGHT);
    ground.lineTo(0, GAME_HEIGHT);
    ground.closePath();
    ground.fillPath();

    // Swaying dual-layer golden paddy rice stalks along horizon with grain heads!
    this.stalks = [];
    for (let x = 12; x < GAME_WIDTH; x += 22) {
      const h = Phaser.Math.Between(34, 58);
      const stalk = this.add.line(x, GAME_HEIGHT - 110, 0, 0, 4, -h, x % 44 === 0 ? 0xfacc15 : 0xdaa520, 0.88)
        .setOrigin(0.5, 1).setDepth(2).setLineWidth(2.6);
      this.stalks.push({ stalk, phase: x * 0.04 });
    }

    // Scenic village props on the right half so left stays clean for title
    drawWaterfallAnimated(this, 632, 290, 36, 295).setDepth(-5);
    drawWoodenFence(this, 560, GAME_HEIGHT - 108, 3, 0.88).setDepth(3);
    drawVillageHut(this, 945, GAME_HEIGHT - 110, 0.92, true).setDepth(3);
    drawVillageHut(this, 1110, GAME_HEIGHT - 102, 0.72, true).setDepth(2);
    drawWindmill(this, 825, GAME_HEIGHT - 120, 0.78).setDepth(1);
    drawScarecrow(this, 892, GAME_HEIGHT - 104, 0.76).setDepth(3);
    drawVillageChicken(this, 815, GAME_HEIGHT - 96, 0.95).setDepth(5);
    drawPalmTree(this, 1210, GAME_HEIGHT - 105, 195, -24).setDepth(2);
    drawSugarcaneClump(this, 1025, GAME_HEIGHT - 92, 130, 5, true).setDepth(4);
    drawTraditionalLamp(this, 875, GAME_HEIGHT - 92, true).container.setDepth(5);
    drawTraditionalLamp(this, 1045, GAME_HEIGHT - 88, true).container.setDepth(5);

    // Friendly sacred white Pongal bull standing peacefully on the hill
    this.velli = new NPC(this, 'velli', 725, GAME_HEIGHT - 106, { badge: '' });
    this.velli.container.setScale(1.22).setDepth(6);
    this.velli.badge.setVisible(false);

    // Silhouetted Aru gazing toward the glowing Sun Temple
    this.drawMenuAru(625, GAME_HEIGHT - 112);

    // Ambient floating dust, golden sparks & butterflies
    this.ambient = Particles.createAmbientLayer(this, GAME_WIDTH, GAME_HEIGHT, 'golden');
    this.t = 0;

    if (window.gameUI) window.gameUI.showMenu();
  }

  drawMenuAru(x, y) {
    const c = this.add.container(x, y).setDepth(7).setScale(1.3);
    const g = this.add.graphics();
    // Glowing nature aura behind Aru
    const aura = this.add.circle(0, -34, 34, 0x54f096, 0.16).setBlendMode(Phaser.BlendModes.ADD);
    c.add(aura);
    // Flowing crimson cape
    this.cape = this.add.graphics();
    c.add(this.cape);
    // Body — traditional cream veshti/kurta with gold border, looking toward the Sun Temple
    g.fillStyle(0xf8ecd0, 1);
    g.fillRoundedRect(-10, -44, 20, 32, 6);
    g.fillStyle(0xb83526, 1);
    g.fillRect(-10, -28, 20, 4);
    g.fillStyle(0xd99b26, 1);
    g.fillRect(-10, -16, 20, 3);
    // Legs / feet
    g.fillStyle(0xcf8959, 1);
    g.fillRect(-7, -12, 5, 11);
    g.fillRect(2, -12, 5, 11);
    // Head + profile cheek
    g.fillStyle(0xd99262, 1);
    g.fillCircle(0, -54, 11);
    g.fillStyle(0x21140f, 1);
    g.fillCircle(-2, -57, 11);
    g.fillCircle(-7, -53, 6);
    g.fillCircle(4, -61, 6);
    // Glowing headband gem & sunlit eye
    g.fillStyle(0xd99262, 1);
    g.fillEllipse(5, -53, 9, 11);
    g.fillStyle(0x211209, 1);
    g.fillCircle(6.5, -54, 1.8);
    g.fillStyle(0x54f096, 1);
    g.fillCircle(6.5, -59, 2);
    // Floating emerald nature crystal beside right hand
    g.fillStyle(0x8dffbe, 1);
    g.fillCircle(20, -34, 5.5);
    c.add(g);

    this.tweens.add({
      targets: aura,
      scale: 1.25,
      alpha: 0.28,
      duration: 2100,
      yoyo: true,
      repeat: -1
    });
    this.menuAru = c;
  }

  update(time, delta) {
    const dt = delta / 1000;
    this.t += dt;
    this.ambient.update(this.t, dt);
    this.velli.update(dt);
    for (const s of this.stalks) {
      s.stalk.rotation = Math.sin(this.t * 1.9 + s.phase) * 0.14;
    }
    if (this.cape) {
      this.cape.clear();
      const wave = Math.sin(this.t * 3.8) * 10;
      this.cape.fillStyle(0xc83928, 0.92);
      this.cape.beginPath();
      this.cape.moveTo(-6, -42);
      this.cape.lineTo(-42, -30 + wave * 0.5);
      this.cape.lineTo(-56, -12 + wave);
      this.cape.lineTo(-10, -22);
      this.cape.closePath();
      this.cape.fillPath();
      this.cape.lineStyle(3, 0x3de080, 0.95);
      this.cape.lineBetween(-4, -40, -30, -34 + wave * 0.6);
    }
  }
}
