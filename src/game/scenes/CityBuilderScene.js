import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, CITY_BUILDINGS } from '../constants.js';
import {
  buildParallaxBackground,
  drawVillageHut,
  drawWindmill,
  drawTraditionalLamp,
  drawSugarcaneClump,
  drawGopuram
} from '../effects/EnvironmentPainter.js';
import { Particles } from '../effects/Particles.js';
import { NPC } from '../entities/NPC.js';
import { gameState } from '../state/GameState.js';
import { audio } from '../systems/AudioSystem.js';

const GROUND_Y = 470;
const PLOT_XS = [130, 275, 420, 565, 710, 855, 1000, 1145];

export class CityBuilderScene extends Phaser.Scene {
  constructor() {
    super('CityBuilderScene');
  }

  create() {
    audio.setMood('victory');
    buildParallaxBackground(this, GAME_WIDTH, GAME_HEIGHT, 'golden');

    // Lush sunlit harvest plateau
    const g = this.add.graphics().setDepth(-2);
    g.fillStyle(0x4b3019, 1);
    g.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);
    g.fillStyle(0x4d9c44, 1);
    g.fillRect(0, GROUND_Y - 8, GAME_WIDTH, 22);
    g.fillStyle(0xd9ba4c, 0.85);
    g.fillRect(0, GROUND_Y - 8, GAME_WIDTH, 6);

    // Cobblestone royal promenade
    g.fillStyle(0xd8bd8a, 0.65);
    g.fillRoundedRect(46, GROUND_Y + 12, GAME_WIDTH - 92, 22, 10);

    this.plotContainers = {};
    this.plotRings = {};
    this.walkers = [];
    this.selectedBuildingId = 'hut';
    this.ambient = Particles.createAmbientLayer(this, GAME_WIDTH, GAME_HEIGHT, 'golden');
    this.t = 0;

    // Create 8 clickable build plots
    PLOT_XS.forEach((px, idx) => {
      const ring = this.add.ellipse(px, GROUND_Y - 2, 116, 22, 0xffe47a, 0.24)
        .setStrokeStyle(2.5, 0xfff0a8, 0.78)
        .setDepth(3)
        .setInteractive({ useHandCursor: true });

      const plus = this.add.text(px, GROUND_Y - 28, '+', {
        fontFamily: 'Cinzel, Georgia, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#ffe994',
        stroke: '#2b1608',
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(4);

      this.tweens.add({
        targets: ring,
        alpha: 0.45,
        scaleX: 1.05,
        duration: 1200 + idx * 90,
        yoyo: true,
        repeat: -1
      });

      ring.on('pointerover', () => {
        ring.setScale(1.1);
        ring.setFillStyle(0x54f096, 0.42);
      });
      ring.on('pointerout', () => {
        ring.setScale(1);
        ring.setFillStyle(0xffe47a, 0.24);
      });
      ring.on('pointerdown', () => this.handlePlotClick(idx));

      this.plotRings[idx] = { ring, plus, x: px };

      // Render already-saved buildings from localStorage!
      const existing = gameState.state.cityPlots?.[idx];
      if (existing) {
        this.renderBuildingOnPlot(idx, existing.id, existing.level, false);
      }
    });

    // Always welcome Velli & Elder Kavya walking gently along the promenade
    this.addWalker('velli', 290, 26);
    this.addWalker('elder', 960, -22);

    window.activeCityScene = this;
    window.gameUI?.showCityBuilder();
  }

  addWalker(kind, startX, speed) {
    const npc = new NPC(this, kind, startX, GROUND_Y + 6, { badge: '' });
    npc.badge.setVisible(false);
    npc.container.setDepth(12).setScale(0.92);
    this.walkers.push({ npc, speed });
  }

  handlePlotClick(idx) {
    const plots = gameState.state.cityPlots || (gameState.state.cityPlots = {});
    const existing = plots[idx];

    if (existing) {
      if (existing.level >= 3) {
        gameState.notify('This monument is already at Max Level (III)!', 'sun');
        return;
      }
      const meta = CITY_BUILDINGS.find((b) => b.id === existing.id);
      const upgradeCost = Math.max(2, Math.ceil((meta?.cost || 4) * 0.75 * existing.level));
      if (gameState.state.crystals < upgradeCost) {
        gameState.notify(`Need ◆ ${upgradeCost} crystals to upgrade ${meta?.name}!`, 'danger');
        return;
      }
      gameState.state.crystals -= upgradeCost;
      existing.level += 1;
      audio.playVictory();
      this.renderBuildingOnPlot(idx, existing.id, existing.level, true);
      Particles.floatingText(this, PLOT_XS[idx], GROUND_Y - 120, `UPGRADED LV.${existing.level}!`, '#ffe880', 17);
      gameState.logHistory(`Upgraded ${meta?.name || 'Monument'} to Lv.${existing.level}`, '★');
      gameState.save();
      window.gameUI?.refreshCityUI();
      return;
    }

    const meta = CITY_BUILDINGS.find((b) => b.id === this.selectedBuildingId);
    if (!meta) return;
    if (!meta.unlock(gameState.state)) {
      gameState.notify(`Collect its matching relic/offering in adventure mode to unlock ${meta.name}!`, 'sun');
      return;
    }
    if (gameState.state.crystals < meta.cost) {
      gameState.notify(`Need ◆ ${meta.cost} crystals! (You have ◆ ${gameState.state.crystals})`, 'danger');
      return;
    }

    gameState.state.crystals -= meta.cost;
    plots[idx] = { id: meta.id, level: 1 };
    audio.playRestore();
    this.renderBuildingOnPlot(idx, meta.id, 1, true);
    Particles.floatingText(this, PLOT_XS[idx], GROUND_Y - 115, `+${meta.prosperity} PROSPERITY!`, '#8effba', 16);
    gameState.logHistory(`Built ${meta.name} in Harvest City`, meta.icon);

    const builtCount = Object.keys(plots).length;
    if (builtCount >= 5) {
      gameState.unlockAchievement('city_architect');
    }
    if (this.walkers.length < 7 && builtCount % 2 === 0) {
      this.addWalker(builtCount % 4 === 0 ? 'farmer' : 'villager', PLOT_XS[idx], builtCount % 4 === 0 ? 30 : -28);
    }

    gameState.save();
    window.gameUI?.refreshCityUI();
  }

  renderBuildingOnPlot(idx, id, level = 1, animate = true) {
    const x = PLOT_XS[idx];
    if (this.plotContainers[idx]) {
      this.plotContainers[idx].destroy();
    }
    this.plotRings[idx]?.plus?.setVisible(false);

    const wrap = this.add.container(x, GROUND_Y).setDepth(6 + (idx % 2));
    const scaleBoost = 0.88 + (level - 1) * 0.12;

    if (id === 'hut') {
      const h = drawVillageHut(this, 0, 0, 0.92 * scaleBoost, true);
      wrap.add(h);
    } else if (id === 'lamp_row') {
      [-34, 0, 34].forEach((ox) => wrap.add(drawTraditionalLamp(this, ox, 0, true).container));
    } else if (id === 'sugarcane_arch') {
      wrap.add(drawSugarcaneClump(this, -34, 0, 128 * scaleBoost, 3, true));
      wrap.add(drawSugarcaneClump(this, 34, 0, 128 * scaleBoost, 3, true));
      const banner = this.add.graphics();
      banner.lineStyle(5, 0xffb732, 1);
      banner.lineBetween(-34, -108 * scaleBoost, 34, -108 * scaleBoost);
      for (let mx = -26; mx <= 26; mx += 13) {
        banner.fillStyle(mx % 26 === 0 ? 0xff9f1c : 0x42d67c, 1);
        banner.fillCircle(mx, -102 * scaleBoost, 5);
      }
      wrap.add(banner);
    } else if (id === 'windmill') {
      wrap.add(drawWindmill(this, 0, 0, 0.85 * scaleBoost));
    } else if (id === 'velli_shrine') {
      const g = this.add.graphics();
      g.fillStyle(0xa83828, 1);
      g.fillRoundedRect(-44, -82 * scaleBoost, 88, 18, 6);
      g.fillStyle(0xd99b26, 1);
      g.fillRect(-38, -68 * scaleBoost, 8, 68 * scaleBoost);
      g.fillRect(30, -68 * scaleBoost, 8, 68 * scaleBoost);
      g.fillTriangle(-50, -82 * scaleBoost, 50, -82 * scaleBoost, 0, -112 * scaleBoost);
      wrap.add(g);
      const bull = new NPC(this, 'velli', 0, 0, { badge: '' });
      bull.badge.setVisible(false);
      bull.container.setScale(0.75 * scaleBoost);
      wrap.add(bull.container);
    } else if (id === 'pongal_plaza') {
      const g = this.add.graphics();
      g.fillStyle(0x7c5024, 1);
      g.fillRoundedRect(-46, -14, 92, 16, 6);
      g.fillStyle(0xc96228, 1);
      g.fillEllipse(0, -40 * scaleBoost, 56, 42);
      g.fillStyle(0xfff8e2, 1);
      g.fillEllipse(0, -62 * scaleBoost, 38, 14);
      wrap.add(g);
      const glow = this.add.circle(0, -48 * scaleBoost, 48, 0xffd96a, 0.25).setBlendMode(Phaser.BlendModes.ADD);
      wrap.add(glow);
    } else if (id === 'lotus_fountain') {
      const g = this.add.graphics();
      g.fillStyle(0x3a6f75, 1);
      g.fillEllipse(0, -8, 92, 24);
      g.fillStyle(0x4bf0e0, 0.9);
      g.fillEllipse(0, -12, 76, 16);
      g.fillStyle(0x4bf0e0, 0.65);
      g.fillTriangle(-14, -14, 14, -14, 0, -86 * scaleBoost);
      g.fillStyle(0xff8fa8, 1);
      g.fillCircle(-18, -14, 8);
      g.fillCircle(18, -14, 8);
      g.fillStyle(0xffe478, 1);
      g.fillCircle(0, -88 * scaleBoost, 10);
      wrap.add(g);
    } else if (id === 'sun_obelisk') {
      const g = this.add.graphics();
      g.fillStyle(0xb87a24, 1);
      g.fillTriangle(-24, 0, 24, 0, 0, -138 * scaleBoost);
      g.fillStyle(0xffe478, 1);
      g.fillCircle(0, -148 * scaleBoost, 18);
      wrap.add(g);
      wrap.add(this.add.circle(0, -148 * scaleBoost, 46, 0xffe478, 0.35).setBlendMode(Phaser.BlendModes.ADD));
    } else if (id === 'storm_conservatory') {
      const g = this.add.graphics();
      g.fillStyle(0x28566e, 0.85);
      g.fillRoundedRect(-44, -90 * scaleBoost, 88, 90 * scaleBoost, { tl: 44, tr: 44, bl: 4, br: 4 });
      g.lineStyle(3, 0x9ef7ff, 0.9);
      g.strokeRoundedRect(-44, -90 * scaleBoost, 88, 90 * scaleBoost, { tl: 44, tr: 44, bl: 4, br: 4 });
      g.fillStyle(0x52e088, 1);
      g.fillCircle(-16, -24, 16);
      g.fillCircle(14, -28, 20);
      wrap.add(g);
    } else if (id === 'sky_gopuram') {
      const g = this.add.graphics();
      drawGopuram(g, 0, 0, 96 * scaleBoost, 225 * scaleBoost, 0xc78834, 0xffe27a, 1);
      wrap.add(g);
      wrap.add(this.add.circle(0, -198 * scaleBoost, 58, 0xffe478, 0.28).setBlendMode(Phaser.BlendModes.ADD));
    }

    // Level star badge
    const lvlBadge = this.add.text(0, 18, '★'.repeat(level), {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '13px',
      color: '#ffe878',
      stroke: '#241206',
      strokeThickness: 3
    }).setOrigin(0.5);
    wrap.add(lvlBadge);

    if (animate) {
      wrap.setScale(0.1, 0.1);
      this.tweens.add({
        targets: wrap,
        scaleX: 1,
        scaleY: 1,
        duration: 520,
        ease: 'Back.Out'
      });
      Particles.pulseRing(this, x, GROUND_Y - 30, 95, 0xffe478, 5);
      Particles.burst(this, x, GROUND_Y - 40, 0xffe07d, 18, 165);
    }

    this.plotContainers[idx] = wrap;
  }

  getCityStats() {
    const plots = gameState.state.cityPlots || {};
    let prosperity = 0;
    let count = 0;
    Object.values(plots).forEach((p) => {
      const meta = CITY_BUILDINGS.find((b) => b.id === p.id);
      if (meta) {
        prosperity += meta.prosperity * p.level;
        count += 1;
      }
    });
    let rank = 'Harvest Hamlet';
    if (prosperity >= 320) rank = 'Eternal Pongal Capital';
    else if (prosperity >= 200) rank = 'Radiant Kingdom';
    else if (prosperity >= 110) rank = 'Golden Township';
    else if (prosperity >= 45) rank = 'Harvest Village';
    return { prosperity, count, rank };
  }

  update(time, delta) {
    const dt = Math.min(0.05, delta / 1000);
    this.t += dt;
    this.ambient.update(this.t, dt);
    this.walkers.forEach((w) => {
      w.npc.container.x += w.speed * dt;
      if (w.npc.container.x < 75) w.speed = Math.abs(w.speed);
      if (w.npc.container.x > GAME_WIDTH - 75) w.speed = -Math.abs(w.speed);
      w.npc.container.scaleX = (w.speed >= 0 ? -0.92 : 0.92);
      w.npc.update(dt);
    });
  }
}
