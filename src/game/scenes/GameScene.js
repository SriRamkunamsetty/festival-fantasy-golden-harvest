import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, ABILITIES, ZONE_META } from '../constants.js';
import { ZONES, GROUND_Y } from '../levels/zones.js';
import {
  buildParallaxBackground,
  drawVillageHut,
  drawWindmill,
  drawPalmTree,
  drawSugarcaneClump,
  drawTraditionalLamp,
  drawWaterWheel,
  drawWaterfallAnimated,
  drawVillageChicken,
  drawScarecrow,
  drawWoodenFence,
  drawMarigoldArch,
  drawBanyanTree
} from '../effects/EnvironmentPainter.js';
import { Particles, showZoneBanner } from '../effects/Particles.js';
import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { NPC } from '../entities/NPC.js';
import { gameState } from '../state/GameState.js';
import { audio } from '../systems/AudioSystem.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.zoneId = data?.zoneId || gameState.state.currentZone || 'golden_fields';
    if (!ZONES[this.zoneId]) this.zoneId = 'golden_fields';
    this.spawnOverride = data?.spawn || null;
  }

  create() {
    this.zone = ZONES[this.zoneId];
    gameState.state.currentZone = this.zoneId;
    gameState.unlockZone(this.zoneId);
    audio.setMood(this.zoneId);

    this.physics.world.setBounds(0, 0, this.zone.width, GAME_HEIGHT + 120);
    this.cameras.main.setBounds(0, 0, this.zone.width, GAME_HEIGHT);

    // State collections
    this.platforms = this.physics.add.staticGroup();
    this.movingPlatforms = [];
    this.cropPatches = [];
    this.collectibles = [];
    this.ingredients = [];
    this.npcs = [];
    this.enemies = [];
    this.kolamAltars = [];
    this.checkpoints = [];
    this.growthNodes = [];
    this.tempPlatforms = [];
    this.waterWheels = [];
    this.lamps = [];
    this.mirrors = [];
    this.jumpPads = [];
    this.braziers = [];
    this.swayGrass = [];
    this.rainDrops = [];
    this.enemyProjectiles = [];
    this.hitstopTimer = 0;
    this.shakeTrauma = 0;
    this.waterChannelG = null;
    this.waterChannelRestored = false;
    this.waterAnimAccum = 0;
    this.autoSaveAccum = 0;
    this.kolamSecretPlatforms = {};
    this.pausedForModal = false;
    this.modalOpen = false;
    this.t = 0;

    // 1. Hand-painted multi-layer parallax sky, sunbeams, floating islands, temples & hills
    buildParallaxBackground(this, GAME_WIDTH, GAME_HEIGHT, this.zone.theme);

    // 2. Ground geometry (split around river channel if present)
    this.buildGround();

    // 3. Static & moving platforms
    this.buildPlatforms();

    // 4. Zone architecture & natural props
    this.buildDecor();

    // 5. Gameplay objects
    this.buildCrops();
    this.buildGrowthNodes();
    this.buildCrystals();
    this.buildIngredients();
    this.buildNPCs();
    this.buildKolamAltars();
    this.buildPongalPot();
    this.buildShrine();
    this.buildSunPuzzle();
    this.buildWaterWheels();
    this.buildJumpPads();
    this.buildBraziers();
    this.buildRain();
    this.buildCheckpoints();
    this.buildEnemies();
    this.buildPortal();

    // 6. Player Aru — resumes from exact last saved position when continuing!
    const lastPos = gameState.state.lastPosition;
    const sp = this.spawnOverride
      || (lastPos && lastPos.zone === this.zoneId ? lastPos : null)
      || (gameState.state.checkpoint?.zone === this.zoneId ? gameState.state.checkpoint : this.zone.spawn);
    this.player = new Player(this, sp.x, Math.min(sp.y, GROUND_Y - 50));
    this.physics.add.collider(this.player.bodyObj, this.platforms);
    this.movingPlatforms.forEach((mp) => {
      this.physics.add.collider(this.player.bodyObj, mp.rect);
    });

    // Camera smooth follow with look-ahead offset
    this.cameras.main.startFollow(this.player.bodyObj, true, 0.1, 0.12);
    this.cameras.main.followOffset.set(-68, 22);
    this.cameras.main.fadeIn(450, 20, 11, 5);

    // Ambient atmosphere (dust motes, fireflies, butterflies)
    this.ambient = Particles.createAmbientLayer(this, this.zone.width, GAME_HEIGHT, this.zone.theme);

    // Keyboard bindings
    this.keys = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      w: Phaser.Input.Keyboard.KeyCodes.W,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      j: Phaser.Input.Keyboard.KeyCodes.J,
      k: Phaser.Input.Keyboard.KeyCodes.K,
      l: Phaser.Input.Keyboard.KeyCodes.L,
      e: Phaser.Input.Keyboard.KeyCodes.E,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC,
      p: Phaser.Input.Keyboard.KeyCodes.P,
      m: Phaser.Input.Keyboard.KeyCodes.M,
      i: Phaser.Input.Keyboard.KeyCodes.I
    });

    // Expose hook for UI / mobile buttons
    window.activeGameScene = this;
    if (window.gameUI) window.gameUI.showHUD(this.zoneId);
    showZoneBanner(this.zoneId);
    gameState.save();
  }

  buildGround() {
    const ch = this.zone.hasWaterChannel;
    const segments = ch
      ? [
        { x0: 0, x1: ch.x - ch.w / 2 },
        ...(ch.x + ch.w / 2 < this.zone.width ? [{ x0: ch.x + ch.w / 2, x1: this.zone.width }] : [])
      ]
      : [{ x0: 0, x1: this.zone.width }];

    segments.forEach((seg) => {
      const w = seg.x1 - seg.x0;
      const cx = seg.x0 + w / 2;
      const g = this.add.graphics().setDepth(2);
      // Rich soil earth body
      g.fillStyle(this.zone.groundColor, 1);
      g.fillRect(seg.x0, GROUND_Y, w, GAME_HEIGHT - GROUND_Y + 80);
      // Darker subsoil strata
      g.fillStyle(0x1f1108, 0.25);
      g.fillRect(seg.x0, GROUND_Y + 42, w, 100);
      // Lush top turf band
      g.fillStyle(this.zone.grassColor, 1);
      g.fillRect(seg.x0, GROUND_Y - 4, w, 20);
      // Sunlit grass highlight
      g.fillStyle(this.zone.grassHighlight, 0.72);
      g.fillRect(seg.x0, GROUND_Y - 5, w, 6);

      // Decorative reactive grass tufts & swaying golden stalks
      for (let tx = seg.x0 + 22; tx < seg.x1 - 22; tx += 34) {
        const blade = this.add.line(tx, GROUND_Y - 3, 0, 0, Phaser.Math.Between(-3, 3), -Phaser.Math.Between(14, 24), this.zone.grassHighlight, 0.9)
          .setOrigin(0.5, 1).setLineWidth(2.4).setDepth(7);
        this.swayGrass.push({ blade, x: tx, phase: tx * 0.045, bend: 0 });
        if (tx % 102 < 34 && (this.zone.theme === 'golden' || this.zone.theme === 'citadel')) {
          g.fillStyle(0xffcb3b, 0.95);
          g.fillCircle(tx + 8, GROUND_Y - 12, 3.2);
        }
      }

      const collider = this.add.rectangle(cx, GROUND_Y + 60, w, 120, 0x000000, 0);
      this.platforms.add(collider);
    });

    // Withered -> Flowing turquoise water channel (life-pulse restorable!)
    if (ch) {
      this.waterChannelInfo = ch;
      this.waterChannelRestored = Boolean(gameState.state.restoredIds[`water_${this.zoneId}`]) || this.zoneId !== 'golden_fields';
      this.waterChannelG = this.add.graphics().setDepth(3);
      this.drawWaterChannel();
      if (!this.waterChannelRestored) {
        this.waterHint = this.add.text(ch.x, GROUND_Y + 8, '[J] Restore River Flow', {
          fontFamily: 'Nunito, sans-serif', fontSize: '11px', fontStyle: 'bold',
          color: '#a8f9ff', backgroundColor: 'rgba(18,28,32,0.8)', padding: { x: 6, y: 2 }
        }).setOrigin(0.5).setDepth(7);
      }
    }
  }

  buildPlatforms() {
    this.zone.platforms.forEach((p, idx) => {
      const g = this.add.container(p.x, p.y).setDepth(5);
      const gfx = this.add.graphics();
      if (p.style === 'bridge') {
        gfx.fillStyle(0x7c4820, 1);
        gfx.fillRoundedRect(-p.w / 2, -p.h / 2, p.w, p.h, 5);
        // Wooden railing posts & rope
        for (let px = -p.w / 2 + 12; px <= p.w / 2 - 12; px += 48) {
          gfx.fillStyle(0x5c3314, 1);
          gfx.fillRect(px - 3, -34, 6, 30);
        }
        gfx.lineStyle(2.5, 0xc99c58, 1);
        gfx.lineBetween(-p.w / 2 + 12, -26, p.w / 2 - 12, -26);
      } else if (p.style === 'lotus') {
        // Giant floating emerald lotus pad with pink blossom!
        gfx.fillStyle(0x1f8a57, 1);
        gfx.fillEllipse(0, 0, p.w, 26);
        gfx.fillStyle(0x47d484, 0.9);
        gfx.fillEllipse(0, -4, p.w - 14, 16);
        gfx.fillStyle(0xff8fa8, 1);
        gfx.fillCircle(-p.w * 0.34, -10, 7);
        gfx.fillCircle(-p.w * 0.34 + 7, -8, 6);
        gfx.fillStyle(0xffdf70, 1);
        gfx.fillCircle(-p.w * 0.34 + 3, -9, 3);
      } else if (p.style === 'stone') {
        gfx.fillStyle(0x6e5c4a, 1);
        gfx.fillRoundedRect(-p.w / 2, -p.h / 2, p.w, p.h, 7);
        gfx.fillStyle(this.zone.theme === 'temple' ? 0xe0aa48 : 0x56b850, 1);
        gfx.fillRoundedRect(-p.w / 2 + 2, -p.h / 2, p.w - 4, 8, 4);
        // Subtle stone block carved edge
        gfx.lineStyle(1.5, 0x3b2f24, 0.5);
        gfx.lineBetween(-p.w * 0.2, -p.h / 2 + 8, -p.w * 0.2, p.h / 2);
        gfx.lineBetween(p.w * 0.2, -p.h / 2 + 8, p.w * 0.2, p.h / 2);
      } else {
        // Wood / earth terrace
        gfx.fillStyle(p.style === 'wood' ? 0x804c24 : 0x6b4523, 1);
        gfx.fillRoundedRect(-p.w / 2, -p.h / 2, p.w, p.h, 8);
        gfx.fillStyle(0x5bbf4d, 1);
        gfx.fillRoundedRect(-p.w / 2, -p.h / 2, p.w, 8, 4);
        gfx.fillStyle(0xb9dc53, 0.65);
        gfx.fillRect(-p.w / 2 + 6, -p.h / 2, p.w - 12, 3);
      }
      g.add(gfx);

      if (p.moving) {
        const rect = this.add.rectangle(p.x, p.y, p.w, p.h, 0x00ff00, 0);
        this.physics.add.existing(rect);
        rect.body.setImmovable(true);
        rect.body.setAllowGravity(false);
        this.movingPlatforms.push({
          rect,
          visual: g,
          baseX: p.x,
          baseY: p.y,
          axis: p.moving.axis,
          dist: p.moving.dist,
          speed: p.moving.speed,
          phase: idx * 1.4,
          prevX: p.x,
          prevY: p.y
        });
      } else {
        const col = this.add.rectangle(p.x, p.y, p.w, p.h, 0x000000, 0);
        this.platforms.add(col);
      }
    });
  }

  drawWaterChannel() {
    if (!this.waterChannelG || !this.waterChannelInfo) return;
    const ch = this.waterChannelInfo;
    const wx = ch.x - ch.w / 2;
    const wg = this.waterChannelG;
    wg.clear();
    if (this.waterChannelRestored) {
      wg.fillGradientStyle(0x2ec4cc, 0x2ec4cc, 0x0f566e, 0x0f566e, 0.94);
      wg.fillRect(wx, GROUND_Y + 22, ch.w, GAME_HEIGHT - GROUND_Y);
      wg.fillStyle(0xa8fff4, 0.55);
      for (let rx = wx + 18; rx < wx + ch.w - 30; rx += 56) {
        const shift = (this.t * 48 + rx) % Math.max(40, ch.w - 40);
        wg.fillRoundedRect(wx + shift, GROUND_Y + 32 + (rx % 3) * 10, 32, 4, 2);
      }
    } else {
      wg.fillGradientStyle(0x6e665c, 0x6e665c, 0x3b3530, 0x3b3530, 0.92);
      wg.fillRect(wx, GROUND_Y + 32, ch.w, GAME_HEIGHT - GROUND_Y);
      wg.lineStyle(2, 0x4f4740, 0.7);
      for (let rx = wx + 24; rx < wx + ch.w - 24; rx += 52) {
        wg.lineBetween(rx, GROUND_Y + 36, rx + 26, GROUND_Y + 52);
      }
    }
  }

  spawnEnemyProjectile(x, y, vx, vy, kind = 'orb') {
    const isShock = kind === 'shockwave';
    const sprite = isShock
      ? this.add.triangle(x, y, -12, 10, 0, -14, 12, 10, 0xff8b28, 0.95).setDepth(15)
      : this.add.circle(x, y, 9, 0x581c87, 0.95).setStrokeStyle(2.5, 0xf43f5e, 1).setDepth(15);
    this.enemyProjectiles.push({ sprite, vx, vy, life: 2.8, isShock });
  }

  triggerHitstop(duration = 0.048, trauma = 0.25) {
    this.hitstopTimer = Math.max(this.hitstopTimer, duration);
    this.shakeTrauma = Math.max(this.shakeTrauma, trauma);
  }

  buildDecor() {
    const d = this.zone.decor || {};
    (d.huts || []).forEach((h) => drawVillageHut(this, h.x, h.y, h.s, gameState.state.solvedPuzzles.pongal_pot).setDepth(1));
    (d.windmills || []).forEach((w) => drawWindmill(this, w.x, w.y, w.s).setDepth(0));
    (d.palms || []).forEach((p) => drawPalmTree(this, p.x, p.y, p.h, p.lean).setDepth(0));
    (d.sugarcane || []).forEach((s) => drawSugarcaneClump(this, s.x, s.y, s.h, s.c, true).setDepth(3));
    // Extra charming Pongal village life props from harvest-festival!
    if (this.zoneId === 'golden_fields') {
      drawWoodenFence(this, 100, GROUND_Y, 4, 0.95).setDepth(2);
      drawScarecrow(this, 595, GROUND_Y, 0.92).setDepth(3);
      drawVillageChicken(this, 430, GROUND_Y, 1.05).setDepth(5);
      drawVillageChicken(this, 885, GROUND_Y, 0.92).setDepth(5);
      drawMarigoldArch(this, 750, GROUND_Y, 1.1).setDepth(4);
      drawWaterfallAnimated(this, 1380, 290, 52, 310).setDepth(-6);
    } else if (this.zoneId === 'sugarcane_forest') {
      drawBanyanTree(this, 820, GROUND_Y, 1.15).setDepth(-1);
      drawBanyanTree(this, 1690, GROUND_Y, 1.05).setDepth(-1);
    } else if (this.zoneId === 'harvest_river') {
      drawWaterfallAnimated(this, 1140, 220, 62, 380).setDepth(-4);
      drawWaterfallAnimated(this, 1890, 230, 56, 370).setDepth(-4);
    } else if (this.zoneId === 'monsoon_terraces') {
      drawWaterfallAnimated(this, 1380, 250, 72, 360).setDepth(-4);
    }
    (d.pillars || []).forEach((px) => {
      const pg = this.add.graphics().setDepth(-4);
      pg.fillStyle(0x82552b, 0.85);
      pg.fillRect(px - 26, 80, 52, GROUND_Y - 80);
      pg.fillStyle(0xd99e42, 0.65);
      pg.fillRect(px - 32, 80, 64, 18);
      pg.fillRect(px - 32, GROUND_Y - 22, 64, 22);
      pg.fillStyle(0xffd96a, 0.45);
      pg.fillRect(px - 10, 150, 20, 20);
      pg.fillCircle(px, 280, 12);
    });
    (d.mushrooms || []).forEach((mx) => {
      const mg = this.add.graphics().setDepth(4);
      mg.fillStyle(0xeee2c8, 1);
      mg.fillRect(mx - 4, GROUND_Y - 24, 8, 24);
      mg.fillStyle(0x4cf0c8, 0.92);
      mg.fillEllipse(mx, GROUND_Y - 26, 32, 16);
      const glow = this.add.circle(mx, GROUND_Y - 28, 26, 0x4cf0c8, 0.22).setBlendMode(Phaser.BlendModes.ADD).setDepth(4);
      this.tweens.add({ targets: glow, alpha: 0.38, scale: 1.15, duration: 1500, yoyo: true, repeat: -1 });
    });
    (d.lamps || []).forEach((lx) => {
      const lit = Boolean(gameState.state.solvedPuzzles.pongal_pot) || this.zoneId !== 'golden_fields';
      const lamp = drawTraditionalLamp(this, lx, GROUND_Y, lit);
      lamp.container.setDepth(5);
      this.lamps.push(lamp);
    });
  }

  buildCrops() {
    (this.zone.cropPatches || []).forEach((cp) => {
      const restored = Boolean(gameState.state.restoredIds[cp.id]);
      const c = this.add.container(cp.x, cp.y).setDepth(4);
      const g = this.add.graphics();
      c.add(g);
      const draw = (isOk) => {
        g.clear();
        // Soil bed
        g.fillStyle(isOk ? 0x613c1a : 0x4c453e, 1);
        g.fillRoundedRect(-48, -8, 96, 12, 5);
        // Rice paddy stalks
        for (let i = -36; i <= 36; i += 12) {
          const col = isOk ? (i % 24 === 0 ? 0xf2c244 : 0x52c762) : 0x7b7469;
          const h = isOk ? 46 + (Math.abs(i) % 10) : 24;
          g.lineStyle(4, col, 1);
          g.lineBetween(i, -6, i + (isOk ? 4 : -6), -6 - h);
          if (isOk) {
            g.fillStyle(0xffde6a, 1);
            g.fillEllipse(i + 5, -10 - h, 8, 5);
          }
        }
      };
      draw(restored);
      const badge = this.add.text(0, -68, restored ? '❀' : '[J]', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: restored ? '#8effba' : '#ffe38a',
        backgroundColor: 'rgba(25,13,6,0.75)',
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      c.add(badge);
      this.cropPatches.push({ id: cp.id, x: cp.x, y: cp.y, restored, draw, badge, container: c });
    });
  }

  buildGrowthNodes() {
    (this.zone.growthNodes || []).forEach((gn) => {
      const soil = this.add.circle(gn.x, gn.y + 20, 18, 0x3ed97b, 0.25).setDepth(5).setBlendMode(Phaser.BlendModes.ADD);
      const icon = this.add.text(gn.x, gn.y + 8, '🌱 [K]', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#aaffc9',
        backgroundColor: 'rgba(18,46,28,0.8)',
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5).setDepth(6);
      this.growthNodes.push({ ...gn, grown: false, soil, icon, visual: null, collider: null });
    });
  }

  buildCrystals() {
    (this.zone.crystals || []).forEach((cr) => {
      if (gameState.state.collectedIds[cr.id]) return;
      const aura = this.add.circle(cr.x, cr.y, 19, 0xffd96a, 0.28).setDepth(8).setBlendMode(Phaser.BlendModes.ADD);
      const gem = this.add.polygon(cr.x, cr.y, [0, -14, 9, 0, 0, 14, -9, 0], 0xffe47a, 1).setDepth(9);
      gem.setStrokeStyle(2, 0xffffff, 0.85);
      this.tweens.add({ targets: [gem, aura], y: cr.y - 8, duration: 1200 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.collectibles.push({ id: cr.id, x: cr.x, y: cr.y, gem, aura, collected: false });
    });
  }

  buildIngredients() {
    (this.zone.ingredients || []).forEach((ing) => {
      if (gameState.state.ingredients[ing.key]) return;
      const aura = this.add.circle(ing.x, ing.y, 24, 0x62f2a0, 0.28).setDepth(8).setBlendMode(Phaser.BlendModes.ADD);
      const lbl = this.add.text(ing.x, ing.y, ing.icon, { fontSize: '28px' }).setOrigin(0.5).setDepth(9);
      const tag = this.add.text(ing.x, ing.y - 26, ing.name, {
        fontFamily: 'Nunito, sans-serif', fontSize: '11px', fontStyle: 'bold',
        color: '#fff4cf', backgroundColor: 'rgba(24,13,6,0.75)', padding: { x: 5, y: 2 }
      }).setOrigin(0.5).setDepth(9);
      this.tweens.add({ targets: [lbl, aura, tag], y: '-=7', duration: 1400, yoyo: true, repeat: -1 });
      this.ingredients.push({ ...ing, lbl, aura, tag, collected: false });
    });
  }

  buildNPCs() {
    (this.zone.npcs || []).forEach((n) => {
      const trapped = n.id === 'velli_npc' ? !gameState.state.quests.rescue_velli.done : Boolean(n.trapped);
      const npc = new NPC(this, n.kind, n.x, n.y, { ...n, trapped });
      npc.id = n.id || n.name;
      this.npcs.push(npc);
    });
  }

  buildKolamAltars() {
    (this.zone.kolamAltars || []).forEach((ka) => {
      const solved = Boolean(gameState.state.solvedPuzzles[ka.id]);
      const c = this.add.container(ka.x, ka.y).setDepth(5);
      const g = this.add.graphics();
      g.fillStyle(solved ? 0x267549 : 0x5c361a, 1);
      g.fillRoundedRect(-44, -14, 88, 16, 6);
      // Glowing white rice-flour Kolam diamond above altar
      g.lineStyle(2.5, solved ? 0x7affb2 : 0xfff5dc, 0.95);
      g.strokeCircle(0, -44, 20);
      g.strokeRect(-14, -58, 28, 28);
      g.fillStyle(0xffd96a, 1);
      g.fillCircle(0, -44, 5);
      c.add(g);
      const tag = this.add.text(0, -78, solved ? '✓ Kolam Awakened' : '[E] Living Kolam', {
        fontFamily: 'Nunito, sans-serif', fontSize: '12px', fontStyle: 'bold',
        color: solved ? '#8effba' : '#fff3d6', backgroundColor: 'rgba(25,13,6,0.78)', padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      c.add(tag);
      this.kolamAltars.push({ ...ka, solved, container: c, tag });
      // Hidden Kolam-gated golden floating ledge (appears when Kolam is solved!)
      if (ka.id === 'kolam_fields') {
        this.spawnKolamLedge(ka.id, ka.x, GROUND_Y - 195, solved);
      }
    });
  }

  spawnKolamLedge(id, x, y, visible = false) {
    if (this.kolamSecretPlatforms[id]) return;
    const gfx = this.add.graphics().setDepth(6).setVisible(visible);
    gfx.fillStyle(0xd9982c, 1);
    gfx.fillRoundedRect(x - 80, y - 12, 160, 24, 9);
    gfx.fillStyle(0xfff0a3, 0.95);
    gfx.fillRoundedRect(x - 72, y - 12, 144, 6, 3);
    const col = this.add.rectangle(x, y, 160, 24, 0x00ff00, 0);
    this.physics.add.existing(col, true);
    let collider = null;
    if (visible) {
      collider = this.physics.add.collider(this.player.bodyObj, col);
    }
    this.kolamSecretPlatforms[id] = { gfx, col, collider, x, y };
  }

  buildPongalPot() {
    if (!this.zone.pongalPot) return;
    const p = this.zone.pongalPot;
    const cooked = Boolean(gameState.state.solvedPuzzles.pongal_pot);
    const c = this.add.container(p.x, p.y).setDepth(6);
    const g = this.add.graphics();
    // Hearth stones
    g.fillStyle(0x5a4636, 1);
    g.fillRoundedRect(-28, -14, 56, 14, 5);
    // Warm fire glow
    g.fillStyle(0xff8e24, 0.85);
    g.fillEllipse(0, -14, 28, 12);
    // Terracotta Pongal pot
    g.fillStyle(0xc96228, 1);
    g.fillEllipse(0, -34, 44, 34);
    g.fillStyle(0x8e3b14, 1);
    g.fillRect(-16, -54, 32, 10);
    // White overflowing rice foam if cooked!
    if (cooked) {
      g.fillStyle(0xfff8e6, 1);
      g.fillEllipse(0, -54, 28, 10);
      g.fillCircle(-12, -48, 5);
      g.fillCircle(12, -48, 5);
    }
    // Traditional sugarcane arch flanking the pot!
    g.lineStyle(5, 0x4ca94f, 1);
    g.lineBetween(-34, 0, -24, -76);
    g.lineBetween(34, 0, 24, -76);
    c.add(g);
    const tag = this.add.text(0, -86, cooked ? '✓ Pongal Blessed!' : '[E] Pongal Pot', {
      fontFamily: 'Nunito, sans-serif', fontSize: '12px', fontStyle: 'bold',
      color: cooked ? '#8effba' : '#ffe38a', backgroundColor: 'rgba(25,13,6,0.8)', padding: { x: 6, y: 2 }
    }).setOrigin(0.5);
    c.add(tag);
    this.pongalPotObj = { x: p.x, y: p.y, cooked, container: c, tag };
  }

  buildShrine() {
    if (!this.zone.shrine) return;
    const s = this.zone.shrine;
    const unlocked = gameState.state.abilities.sunburst;
    const c = this.add.container(s.x, s.y).setDepth(6);
    const aura = this.add.circle(0, -48, 42, 0xffd96a, unlocked ? 0.18 : 0.42).setBlendMode(Phaser.BlendModes.ADD);
    const g = this.add.graphics();
    g.fillStyle(0x8d5b28, 1);
    g.fillRoundedRect(-26, -18, 52, 18, 6);
    g.fillStyle(0xffd96a, 1);
    g.fillCircle(0, -48, 16);
    g.lineStyle(3, 0xfff3b8, 0.9);
    g.strokeCircle(0, -48, 24);
    c.add([aura, g]);
    const tag = this.add.text(0, -86, unlocked ? '☼ Sunlight Burst Unlocked' : '[E] Claim Sunlight Burst', {
      fontFamily: 'Nunito, sans-serif', fontSize: '12px', fontStyle: 'bold',
      color: '#ffe588', backgroundColor: 'rgba(25,13,6,0.82)', padding: { x: 6, y: 2 }
    }).setOrigin(0.5);
    c.add(tag);
    this.shrineObj = { x: s.x, y: s.y, aura, tag };
  }

  buildSunPuzzle() {
    if (!this.zone.sunPuzzle) return;
    const pz = this.zone.sunPuzzle;
    this.beamG = this.add.graphics().setDepth(10).setBlendMode(Phaser.BlendModes.ADD);
    // Emitter crystal
    const eg = this.add.graphics().setDepth(7);
    eg.fillStyle(0xffd96a, 1);
    eg.fillCircle(pz.emitter.x, pz.emitter.y, 18);
    eg.lineStyle(3, 0xfff5c0, 1);
    eg.strokeCircle(pz.emitter.x, pz.emitter.y, 24);

    // Receptor Sun Crystal
    this.receptorAura = this.add.circle(pz.receptor.x, pz.receptor.y, 34, 0xffd96a, 0.25).setDepth(7).setBlendMode(Phaser.BlendModes.ADD);
    this.receptorGem = this.add.polygon(pz.receptor.x, pz.receptor.y, [0, -24, 15, 0, 0, 24, -15, 0], gameState.state.solvedPuzzles[pz.puzzleId || 'sun_mirrors'] ? 0xffe47a : 0x7b6a58, 1).setDepth(8);
    this.receptorGem.setStrokeStyle(2.5, 0xfff5d0, 0.9);

    // Rotating Mirrors
    const pzKey = pz.puzzleId || 'sun_mirrors';
    const angles = [0, -Math.PI / 4, -Math.PI / 2, Math.PI / 4]; // index 0 = straight right aligned!
    this.mirrors = pz.mirrors.map((m) => {
      const startIdx = gameState.state.solvedPuzzles[pzKey] ? 0 : m.angleIdx;
      const cont = this.add.container(m.x, m.y).setDepth(8);
      const stand = this.add.rectangle(0, 12, 12, 24, 0x6f4a28, 1);
      const disc = this.add.graphics();
      disc.fillStyle(0xffd96a, 1);
      disc.fillCircle(0, 0, 18);
      disc.fillStyle(0x9ff7ff, 0.92);
      disc.fillRect(-5, -18, 10, 36);
      disc.rotation = angles[startIdx];
      const lbl = this.add.text(0, -34, '[E]', {
        fontFamily: 'Nunito, sans-serif', fontSize: '11px', fontStyle: 'bold',
        color: '#ffe588', backgroundColor: 'rgba(25,13,6,0.75)', padding: { x: 4, y: 1 }
      }).setOrigin(0.5);
      cont.add([stand, disc, lbl]);
      return { id: m.id, x: m.x, y: m.y, angleIdx: startIdx, disc, lbl, cont };
    });

    this.drawSunBeams();
  }

  drawSunBeams() {
    if (!this.beamG || !this.zone.sunPuzzle) return;
    const pz = this.zone.sunPuzzle;
    const puzzleKey = pz.puzzleId || 'sun_mirrors';
    const relicKey = pz.relicKey || 'sunShard';
    const achKey = pz.achievement || 'prism_sage';
    const questId = pz.questId || 'temple_crystal';
    const g = this.beamG;
    g.clear();

    const drawRay = (x1, y1, x2, y2) => {
      g.lineStyle(12, 0xffb82e, 0.35);
      g.lineBetween(x1, y1, x2, y2);
      g.lineStyle(4, 0xfff8c8, 0.95);
      g.lineBetween(x1, y1, x2, y2);
    };

    const [m1, m2, m3] = this.mirrors;
    // Vertical beam down from emitter to m1
    drawRay(pz.emitter.x, pz.emitter.y, m1.x, m1.y);

    if (m1.angleIdx === 0) {
      drawRay(m1.x, m1.y, m2.x, m2.y);
      if (m2.angleIdx === 0) {
        drawRay(m2.x, m2.y, m3.x, m3.y);
        if (m3.angleIdx === 0) {
          drawRay(m3.x, m3.y, pz.receptor.x, pz.receptor.y);
          if (!gameState.state.solvedPuzzles[puzzleKey]) {
            gameState.state.solvedPuzzles[puzzleKey] = true;
            gameState.state.relics[relicKey] = true;
            gameState.setQuestProgress(questId, 1, true);
            gameState.unlockAchievement(achKey);
            gameState.addCrystals(10);
            this.receptorGem.setFillStyle(0xffe47a, 1);
            this.receptorAura.setAlpha(0.65);
            audio.playVictory();
            Particles.pulseRing(this, pz.receptor.x, pz.receptor.y, 195, 0xffe47a, 7);
            Particles.floatingText(this, pz.receptor.x, pz.receptor.y - 44, `${relicKey === 'skyCrown' ? 'SKY CROWN' : 'SUN CRYSTAL'} RECOVERED! +10◆`, '#ffe880', 18);
          }
          return;
        }
      }
    }
    // Misaligned deflection ray preview
    const wrongAngles = [0, -0.7, -1.5, 0.7];
    const last = m1.angleIdx !== 0 ? m1 : (m2.angleIdx !== 0 ? m2 : m3);
    const a = wrongAngles[last.angleIdx] || -0.7;
    drawRay(last.x, last.y, last.x + Math.cos(a) * 140, last.y + Math.sin(a) * 140);
  }

  buildWaterWheels() {
    (this.zone.waterWheels || []).forEach((w) => {
      const active = Boolean(gameState.state.restoredIds[w.id]);
      const ww = drawWaterWheel(this, w.x, w.y, 62, active);
      ww.container.setDepth(4);
      const tag = this.add.text(w.x, w.y - 84, active ? '✓ Flowing' : '[E]/[J] Restore Wheel', {
        fontFamily: 'Nunito, sans-serif', fontSize: '12px', fontStyle: 'bold',
        color: active ? '#8effe0' : '#ffe38a', backgroundColor: 'rgba(20,28,30,0.8)', padding: { x: 6, y: 2 }
      }).setOrigin(0.5).setDepth(7);
      this.waterWheels.push({ id: w.id, x: w.x, y: w.y, active, ...ww, tag });
    });
  }

  buildJumpPads() {
    (this.zone.jumpPads || []).forEach((jp) => {
      const c = this.add.container(jp.x, jp.y).setDepth(7);
      const aura = this.add.circle(0, 0, 28, 0x62f2c4, 0.25).setBlendMode(Phaser.BlendModes.ADD);
      const pad = this.add.ellipse(0, 4, 52, 16, 0xff7da0, 0.95);
      pad.setStrokeStyle(3, 0xffe69c, 1);
      const inner = this.add.ellipse(0, 1, 26, 9, 0xffe07d, 0.95);
      c.add([aura, pad, inner]);
      this.tweens.add({ targets: aura, scale: 1.25, alpha: 0.42, duration: 950, yoyo: true, repeat: -1 });
      this.jumpPads.push({ x: jp.x, y: jp.y, c, cooldown: 0 });
    });
  }

  buildBraziers() {
    (this.zone.braziers || []).forEach((br) => {
      const lit = Boolean(gameState.state.restoredIds[br.id]);
      const c = this.add.container(br.x, br.y).setDepth(6);
      const g = this.add.graphics();
      g.fillStyle(0x4b5c6e, 1);
      g.fillRoundedRect(-18, -30, 36, 30, 5);
      g.fillStyle(0xffc95c, 0.9);
      g.fillRect(-22, -32, 44, 6);
      c.add(g);
      const glow = this.add.circle(0, -44, 34, 0x72efff, lit ? 0.42 : 0).setBlendMode(Phaser.BlendModes.ADD);
      const flame = this.add.ellipse(0, -44, 16, 26, 0xa8f9ff, lit ? 1 : 0);
      c.add([glow, flame]);
      const tag = this.add.text(0, -76, lit ? '✓ Storm Lit' : '[E]/[J] Ignite Brazier', {
        fontFamily: 'Nunito, sans-serif', fontSize: '12px', fontStyle: 'bold',
        color: lit ? '#9ff9ff' : '#ffe38a', backgroundColor: 'rgba(18,24,38,0.82)', padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      c.add(tag);
      this.braziers.push({ id: br.id, x: br.x, y: br.y, lit, glow, flame, tag });
    });
  }

  igniteBrazier(br) {
    if (br.lit) return;
    br.lit = true;
    br.flame.setAlpha(1);
    br.glow.setAlpha(0.42);
    this.tweens.add({ targets: br.flame, scaleY: 1.25, duration: 380, yoyo: true, repeat: -1 });
    br.tag.setText('✓ Storm Lit').setColor('#9ff9ff');
    audio.playSunBurst();
    gameState.markRestored(br.id);
    gameState.addCrystals(5);
    Particles.pulseRing(this, br.x, br.y - 42, 165, 0x72efff, 5);
    Particles.floatingText(this, br.x, br.y - 84, 'BRAZIER LIT! +5◆', '#9ff9ff', 16);
    const count = this.braziers.filter((b) => b.lit).length;
    gameState.setQuestProgress('ignite_monsoon', count);
    if (count >= 2) {
      gameState.state.solvedPuzzles.monsoon_braziers = true;
      gameState.state.relics.stormLotus = true;
      gameState.unlockAchievement('storm_tamer');
      gameState.notify('⛈ Storm Lotus Relic acquired!', 'sun');
    }
  }

  buildRain() {
    if (!this.zone.hasRain) return;
    for (let i = 0; i < 95; i++) {
      const drop = this.add.line(
        Phaser.Math.Between(0, GAME_WIDTH),
        Phaser.Math.Between(0, GAME_HEIGHT),
        0, 0, -5, 18, 0xbbeeff, Phaser.Math.FloatBetween(0.22, 0.5)
      ).setScrollFactor(0).setDepth(19).setLineWidth(1.5);
      this.rainDrops.push({ drop, speed: Phaser.Math.FloatBetween(420, 680) });
    }
  }

  buildCheckpoints() {
    (this.zone.checkpoints || []).forEach((cp) => {
      const active = gameState.state.checkpoint?.zone === this.zoneId && Math.abs(gameState.state.checkpoint.x - cp.x) < 20;
      const g = this.add.graphics().setDepth(5);
      g.fillStyle(0x7c5124, 1);
      g.fillRect(cp.x - 10, cp.y - 44, 20, 44);
      const flame = this.add.circle(cp.x, cp.y - 54, 12, active ? 0x54f096 : 0xb59c72, active ? 0.95 : 0.45).setDepth(6);
      this.checkpoints.push({ id: cp.id, x: cp.x, y: cp.y, active, flame });
    });
  }

  buildEnemies() {
    (this.zone.enemies || []).forEach((e) => {
      this.enemies.push(new Enemy(this, e.type, e.x, e.y, e));
    });
  }

  buildPortal() {
    if (!this.zone.portal) return;
    const p = this.zone.portal;
    const aura = this.add.circle(p.x, p.y - 56, 48, 0xffd96a, 0.25).setDepth(4).setBlendMode(Phaser.BlendModes.ADD);
    const arch = this.add.graphics().setDepth(5);
    arch.lineStyle(8, 0xe8b544, 1);
    arch.strokeRoundedRect(p.x - 36, p.y - 110, 72, 110, { tl: 36, tr: 36, bl: 0, br: 0 });
    arch.fillStyle(0x54f096, 0.26);
    arch.fillRoundedRect(p.x - 29, p.y - 103, 58, 102, { tl: 29, tr: 29, bl: 0, br: 0 });
    this.add.text(p.x, p.y - 130, `→ ${p.label}`, {
      fontFamily: 'Cinzel, Georgia, serif', fontSize: '13px', fontStyle: 'bold',
      color: '#ffe88a', stroke: '#241206', strokeThickness: 3
    }).setOrigin(0.5).setDepth(9);
    this.tweens.add({ targets: aura, scale: 1.18, alpha: 0.42, duration: 1500, yoyo: true, repeat: -1 });
    this.portal = p;
  }

  // ==================== ABILITIES ====================
  castLifePulse() {
    if (gameState.state.cooldowns.pulse > 0) return;
    if (!gameState.spendEnergy(ABILITIES.pulse.cost)) {
      gameState.notify('Not enough Nature Energy!', 'danger');
      return;
    }
    gameState.state.cooldowns.pulse = ABILITIES.pulse.cooldown;
    this.player.triggerCast(0x54f096, 0.36);
    audio.playLifePulse();
    Particles.pulseRing(this, this.player.x, this.player.y, 165, 0x4ef093, 6);
    Particles.burst(this, this.player.x, this.player.y, 0x8dffbe, 14, 160);

    // 1. Revive withered crops
    this.cropPatches.forEach((cp) => {
      if (!cp.restored && Phaser.Math.Distance.Between(this.player.x, this.player.y, cp.x, cp.y - 20) < 170) {
        cp.restored = true;
        cp.draw(true);
        cp.badge.setText('❀').setColor('#8effba');
        gameState.markRestored(cp.id);
        gameState.addCrystals(2);
        audio.playRestore();
        Particles.burst(this, cp.x, cp.y - 30, 0xffe07a, 16, 150);
        Particles.floatingText(this, cp.x, cp.y - 78, 'RESTORED! +2◆', '#8effba', 16);
        if (this.zoneId === 'golden_fields') {
          const doneCount = this.cropPatches.filter((c) => c.restored).length;
          gameState.setQuestProgress('main_fields', doneCount);
        }
      }
    });

    // 2. Free trapped Sacred Cattle (Velli)
    this.npcs.forEach((npc) => {
      if (npc.kind === 'velli' && npc.trapped && Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.x, npc.y - 25) < 185) {
        npc.trapped = false;
        npc.draw();
        audio.playCattleBell();
        Particles.burst(this, npc.x, npc.y - 35, 0x56f59a, 18, 160);
        Particles.floatingText(this, npc.x, npc.y - 95, 'Velli Freed! Press [E]!', '#ffe480', 16);
      }
    });

    // 3. Spin Water Wheels & Ignite Storm Braziers
    this.waterWheels.forEach((w) => {
      if (!w.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, w.x, w.y) < 185) {
        this.activateWaterWheel(w);
      }
    });
    this.braziers.forEach((br) => {
      if (!br.lit && Phaser.Math.Distance.Between(this.player.x, this.player.y, br.x, br.y - 25) < 185) {
        this.igniteBrazier(br);
      }
    });

    // 3b. Restore withered Zone 1 water channel
    if (this.waterChannelInfo && !this.waterChannelRestored && Math.abs(this.player.x - this.waterChannelInfo.x) < this.waterChannelInfo.w * 0.65) {
      this.waterChannelRestored = true;
      gameState.markRestored(`water_${this.zoneId}`);
      gameState.addCrystals(5);
      this.waterHint?.destroy();
      audio.playWaterWheel();
      Particles.burst(this, this.waterChannelInfo.x, GROUND_Y + 18, 0x70f5e6, 20, 165);
      Particles.floatingText(this, this.waterChannelInfo.x, GROUND_Y - 26, 'RIVER FLOW RESTORED! +5◆', '#7affea', 16);
    }

    // 4. Damage / cleanse enemies (with punchy hitstop!)
    this.enemies.forEach((e) => {
      if (e.alive && Phaser.Math.Distance.Between(this.player.x, this.player.y, e.x, e.y) < 170) {
        e.takeDamage(1, 'pulse');
        this.triggerHitstop(0.045, 0.28);
      }
    });
  }

  castNatureGrowth() {
    if (gameState.state.cooldowns.growth > 0) return;
    if (!gameState.spendEnergy(ABILITIES.growth.cost)) {
      gameState.notify('Not enough Nature Energy!', 'danger');
      return;
    }
    gameState.state.cooldowns.growth = ABILITIES.growth.cooldown;
    this.player.triggerCast(0x7eff96, 0.36);
    audio.playGrowth();

    // Check permanent growth node nearby first
    const node = this.growthNodes.find((n) => !n.grown && Phaser.Math.Distance.Between(this.player.x, this.player.y, n.x, n.y) < 170);
    if (node) {
      node.grown = true;
      node.icon.setVisible(false);
      const vineG = this.add.graphics().setDepth(6);
      vineG.lineStyle(10, 0x2eb85c, 1);
      vineG.lineBetween(node.x, node.y + 16, node.x, node.targetY);
      vineG.fillStyle(0x52e685, 1);
      vineG.fillRoundedRect(node.x - node.w / 2, node.targetY - 12, node.w, 22, 10);
      vineG.fillStyle(0xa8ffc4, 0.85);
      vineG.fillRoundedRect(node.x - node.w / 2 + 6, node.targetY - 12, node.w - 12, 7, 4);
      const col = this.add.rectangle(node.x, node.targetY, node.w, 22, 0x00ff00, 0);
      this.platforms.add(col);
      Particles.burst(this, node.x, node.targetY, 0x7affb2, 18, 150);
      Particles.floatingText(this, node.x, node.targetY - 26, 'VINE GROWN!', '#9dffbe', 15);
      gameState.markRestored(node.id);
      return;
    }

    // Otherwise sprout a temporary floating leafy platform ahead of Aru!
    const px = Phaser.Math.Clamp(this.player.x + this.player.facing * 92, 60, this.zone.width - 60);
    const py = this.player.y + 20;
    const plat = this.add.ellipse(px, py, 118, 22, 0x45d67c, 0.92).setDepth(7);
    plat.setStrokeStyle(3, 0xbfffcf, 0.9);
    const col = this.add.rectangle(px, py, 112, 18, 0x00ff00, 0);
    this.physics.add.existing(col, true);
    const collider = this.physics.add.collider(this.player.bodyObj, col);
    Particles.burst(this, px, py, 0x7affb2, 12, 110);
    this.tempPlatforms.push({ plat, col, collider, life: 6.0 });
  }

  castSunlightBurst() {
    if (!gameState.state.abilities.sunburst) {
      gameState.notify('Unlock Sunlight Burst at the Mystic Sugarcane Forest Shrine!', 'sun');
      return;
    }
    if (gameState.state.cooldowns.sunburst > 0) return;
    if (!gameState.spendEnergy(ABILITIES.sunburst.cost)) {
      gameState.notify('Not enough Nature Energy!', 'danger');
      return;
    }
    gameState.state.cooldowns.sunburst = ABILITIES.sunburst.cooldown;
    this.player.triggerCast(0xffd96a, 0.4);
    audio.playSunBurst();

    const dir = this.player.facing;
    Particles.pulseRing(this, this.player.x + dir * 32, this.player.y, 130, 0xffe478, 6);
    const beam = this.add.rectangle(this.player.x + dir * 170, this.player.y - 4, 290, 26, 0xffe87a, 0.85)
      .setDepth(21).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: beam, alpha: 0, scaleY: 0.2, duration: 360, onComplete: () => beam.destroy() });

    // Damage enemies in front (with hitstop!)
    this.enemies.forEach((e) => {
      if (!e.alive) return;
      const dx = e.x - this.player.x;
      const dy = Math.abs(e.y - this.player.y);
      if (dx * dir > -20 && Math.abs(dx) < 320 && dy < 95) {
        e.takeDamage(2, 'sunburst');
        this.triggerHitstop(0.055, 0.35);
      }
    });

    // Rotate mirrors or ignite braziers if hit by Sunlight Burst!
    this.mirrors.forEach((m) => {
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, m.x, m.y) < 280) {
        this.rotateMirror(m);
      }
    });
    this.braziers.forEach((br) => {
      if (!br.lit && Phaser.Math.Distance.Between(this.player.x, this.player.y, br.x, br.y - 25) < 260) {
        this.igniteBrazier(br);
      }
    });
  }

  rotateMirror(m) {
    m.angleIdx = (m.angleIdx + 1) % 4;
    const angles = [0, -Math.PI / 4, -Math.PI / 2, Math.PI / 4];
    m.disc.rotation = angles[m.angleIdx];
    audio.playMirror();
    Particles.burst(this, m.x, m.y, 0xffe47a, 8, 95);
    this.drawSunBeams();
  }

  activateWaterWheel(w) {
    w.active = true;
    w.setSpinning(true);
    w.tag.setText('✓ Flowing').setColor('#8effe0');
    audio.playWaterWheel();
    gameState.markRestored(w.id);
    gameState.addCrystals(4);
    Particles.burst(this, w.x, w.y, 0x70f5e6, 20, 175);
    Particles.floatingText(this, w.x, w.y - 78, 'WATER RESTORED! +4◆', '#7affea', 16);
    const count = this.waterWheels.filter((ww) => ww.active).length;
    gameState.setQuestProgress('restore_river', count);
    if (count >= 2) {
      gameState.state.relics.riverLotus = true;
      gameState.unlockAchievement('river_keeper');
    }
  }

  triggerInteract() {
    const px = this.player.x;
    const py = this.player.y;

    // Portal
    if (this.portal && Phaser.Math.Distance.Between(px, py, this.portal.x, this.portal.y - 45) < 92) {
      audio.playClick();
      if (this.portal.targetZone === 'sun_sanctuary') {
        this.scene.start('BossScene');
      } else {
        this.scene.restart({ zoneId: this.portal.targetZone, spawn: { x: 140, y: 500 } });
      }
      return;
    }

    // Sunlight Burst Shrine
    if (this.shrineObj && !gameState.state.abilities.sunburst && Phaser.Math.Distance.Between(px, py, this.shrineObj.x, this.shrineObj.y - 30) < 95) {
      gameState.state.abilities.sunburst = true;
      gameState.setQuestProgress('unlock_sunburst', 1, true);
      gameState.unlockAchievement('sun_bearer');
      this.shrineObj.tag.setText('☼ Sunlight Burst Unlocked');
      audio.playVictory();
      Particles.pulseRing(this, this.shrineObj.x, this.shrineObj.y - 45, 220, 0xffe478, 7);
      gameState.notify('☼ Learned Sunlight Burst [L]! Press L to unleash golden solar energy.', 'sun');
      gameState.emit('update');
      return;
    }

    // Sun Mirrors
    for (const m of this.mirrors) {
      if (Phaser.Math.Distance.Between(px, py, m.x, m.y) < 88) {
        this.rotateMirror(m);
        return;
      }
    }

    // Water wheels & Storm Braziers
    for (const w of this.waterWheels) {
      if (!w.active && Phaser.Math.Distance.Between(px, py, w.x, w.y) < 120) {
        this.activateWaterWheel(w);
        return;
      }
    }
    for (const br of this.braziers) {
      if (!br.lit && Phaser.Math.Distance.Between(px, py, br.x, br.y - 25) < 110) {
        this.igniteBrazier(br);
        return;
      }
    }

    // Living Kolam Altar
    for (const ka of this.kolamAltars) {
      if (Phaser.Math.Distance.Between(px, py, ka.x, ka.y - 30) < 90) {
        if (ka.solved) {
          gameState.notify('This sacred Kolam glows peacefully.', 'emerald');
        } else if (window.gameUI) {
          window.gameUI.openKolam(ka);
        }
        return;
      }
    }

    // Magical Pongal Pot
    if (this.pongalPotObj && Phaser.Math.Distance.Between(px, py, this.pongalPotObj.x, this.pongalPotObj.y - 30) < 96) {
      if (this.pongalPotObj.cooked) {
        gameState.heal(6);
        gameState.state.energy = gameState.state.maxEnergy;
        gameState.notify('Warm sweet Pongal restored full Health & Energy!', 'sun');
        audio.playRestore();
      } else {
        const ings = Object.values(gameState.state.ingredients).filter(Boolean).length;
        if (ings < 3) {
          gameState.notify(`Gather all 3 ingredients first! (${ings}/3: Rice, Milk, Sugarcane)`, 'sun');
        } else if (window.gameUI) {
          window.gameUI.openPongalCooking();
        }
      }
      return;
    }

    // NPCs & Velli
    for (const npc of this.npcs) {
      if (Phaser.Math.Distance.Between(px, py, npc.x, npc.y - 28) < 95) {
        if (npc.kind === 'velli') {
          if (npc.trapped) {
            gameState.notify('Dark vines bind Velli! Cast Life Pulse [J] to free him!', 'emerald');
          } else {
            audio.playCattleBell();
            if (!gameState.state.quests.rescue_velli.done) {
              gameState.setQuestProgress('rescue_velli', 1, true);
              gameState.state.relics.goldenBell = true;
              gameState.unlockAchievement('cattle_friend');
              gameState.addCrystals(5);
              gameState.heal(6);
            }
            if (window.gameUI) window.gameUI.openDialogue(npc);
          }
        } else if (window.gameUI) {
          window.gameUI.openDialogue(npc);
        }
        return;
      }
    }
  }

  onKolamSolved(altar) {
    altar.solved = true;
    altar.tag.setText('✓ Kolam Awakened').setColor('#8effba');
    gameState.state.solvedPuzzles[altar.id] = true;
    if (altar.id === 'kolam_fields') gameState.setQuestProgress('kolam_blessing', 1, true);
    gameState.unlockAchievement('kolam_master');
    gameState.addCrystals(altar.rewardCrystals || 6);
    // Reveal hidden golden floating ledge!
    const secret = this.kolamSecretPlatforms[altar.id];
    if (secret) {
      secret.gfx.setVisible(true);
      secret.collider = this.physics.add.collider(this.player.bodyObj, secret.col);
      Particles.pulseRing(this, secret.x, secret.y, 120, 0xffe47a, 5);
      Particles.floatingText(this, secret.x, secret.y - 38, 'SECRET LEDGE REVEALED!', '#fff0a3', 15);
      const bonusAura = this.add.circle(secret.x, secret.y - 44, 18, 0xffd96a, 0.4).setDepth(8).setBlendMode(Phaser.BlendModes.ADD);
      const bonusGem = this.add.polygon(secret.x, secret.y - 44, [0, -14, 9, 0, 0, 14, -9, 0], 0xffe47a, 1).setDepth(9);
      this.collectibles.push({ id: `secret_${altar.id}`, x: secret.x, y: secret.y - 44, gem: bonusGem, aura: bonusAura, collected: false });
    }
    audio.playVictory();
    Particles.pulseRing(this, altar.x, altar.y - 36, 175, 0xffe47a, 6);
    Particles.floatingText(this, altar.x, altar.y - 94, `KOLAM BLESSING! +${altar.rewardCrystals}◆`, '#ffe880', 18);
  }

  onPongalCooked() {
    gameState.state.solvedPuzzles.pongal_pot = true;
    gameState.state.relics.pongalBlessing = true;
    gameState.setQuestProgress('pongal_feast', 4, true);
    gameState.unlockAchievement('pongal_chef');
    gameState.heal(6);
    gameState.state.energy = gameState.state.maxEnergy;
    gameState.addCrystals(10);
    if (this.pongalPotObj) this.pongalPotObj.tag.setText('✓ Pongal Blessed!').setColor('#8effba');
    this.lamps.forEach((l) => l.lightUp());
    audio.playVictory();
    Particles.burst(this, this.pongalPotObj.x, this.pongalPotObj.y - 46, 0xffe47a, 26, 200);
    Particles.floatingText(this, this.pongalPotObj.x, this.pongalPotObj.y - 102, 'PONGALO PONGAL! +10◆', '#ffe880', 20);
  }

  getNearbyPrompt() {
    const px = this.player.x;
    const py = this.player.y;
    if (this.portal && Phaser.Math.Distance.Between(px, py, this.portal.x, this.portal.y - 45) < 92) return `[E] Enter ${this.portal.label}`;
    if (this.shrineObj && !gameState.state.abilities.sunburst && Phaser.Math.Distance.Between(px, py, this.shrineObj.x, this.shrineObj.y - 30) < 95) return '[E] Claim Sunlight Burst Shrine';
    for (const m of this.mirrors) if (Phaser.Math.Distance.Between(px, py, m.x, m.y) < 88) return '[E] Rotate Sun Mirror';
    for (const w of this.waterWheels) if (!w.active && Phaser.Math.Distance.Between(px, py, w.x, w.y) < 120) return '[E] / [J] Restore Water Wheel';
    for (const br of this.braziers) if (!br.lit && Phaser.Math.Distance.Between(px, py, br.x, br.y - 25) < 110) return '[E] / [J] Ignite Storm Brazier';
    for (const ka of this.kolamAltars) if (!ka.solved && Phaser.Math.Distance.Between(px, py, ka.x, ka.y - 30) < 90) return '[E] Trace Living Kolam Puzzle';
    if (this.pongalPotObj && Phaser.Math.Distance.Between(px, py, this.pongalPotObj.x, this.pongalPotObj.y - 30) < 96) {
      return this.pongalPotObj.cooked ? '[E] Enjoy Warm Pongal (Full Heal)' : '[E] Cook Magical Pongal Pot';
    }
    for (const npc of this.npcs) {
      if (Phaser.Math.Distance.Between(px, py, npc.x, npc.y - 28) < 95) {
        if (npc.kind === 'velli' && npc.trapped) return '[J] Cast Life Pulse to Free Velli!';
        return `[E] Speak with ${npc.name}`;
      }
    }
    return '';
  }

  respawnAtCheckpoint() {
    const cp = gameState.state.checkpoint?.zone === this.zoneId ? gameState.state.checkpoint : this.zone.spawn;
    gameState.heal(6);
    gameState.state.energy = gameState.state.maxEnergy;
    this.player.teleport(cp.x, Math.min(cp.y, GROUND_Y - 50));
    this.modalOpen = false;
  }

  update(time, delta) {
    const dt = Math.min(0.05, delta / 1000);
    this.t += dt;
    this.ambient.update(this.t, dt);
    this.npcs.forEach((n) => n.update(dt));

    // Pause movement while modal/dialogue/pause open
    if (this.modalOpen || this.pausedForModal) {
      this.player.body.setVelocityX(0);
      return;
    }

    // Hitstop freeze frames & trauma² screen shake!
    if (this.shakeTrauma > 0) {
      this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.1);
      const mag = this.shakeTrauma * this.shakeTrauma * 0.012;
      this.cameras.main.shake(60, mag);
    }
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return;
    }

    // Update animated flowing water channel sheen at 30 Hz (saves GPU/CPU rebuilds!)
    if (this.waterChannelRestored) {
      this.waterAnimAccum += dt;
      if (this.waterAnimAccum >= 0.033) {
        this.waterAnimAccum = 0;
        this.drawWaterChannel();
      }
    }

    // Debounced browser-only position auto-save every 3.5s so players can stop anytime & resume!
    this.autoSaveAccum += dt;
    if (this.autoSaveAccum >= 3.5 && this.player.y < GROUND_Y + 20) {
      this.autoSaveAccum = 0;
      gameState.recordPosition(this.zoneId, this.player.x, this.player.y);
    }

    gameState.state.playTimeSec += dt;
    gameState.regenEnergy(dt);

    // Keyboard shortcuts for Pause/Map/Inventory are handled globally by UIManager
    // so Esc/I/M cleanly toggle open & closed even when modals pause this scene.

    // Gather unified desktop + mobile input
    const ti = gameState.touchInput;
    const input = {
      left: this.keys.left.isDown || this.keys.a.isDown || ti.left,
      right: this.keys.right.isDown || this.keys.d.isDown || ti.right,
      jumpJust: Phaser.Input.Keyboard.JustDown(this.keys.space) || Phaser.Input.Keyboard.JustDown(this.keys.up) || Phaser.Input.Keyboard.JustDown(this.keys.w) || ti.jumpJust,
      jumpHold: this.keys.space.isDown || this.keys.up.isDown || this.keys.w.isDown || ti.jumpHold
    };
    const pulseJust = Phaser.Input.Keyboard.JustDown(this.keys.j) || ti.pulseJust;
    const growthJust = Phaser.Input.Keyboard.JustDown(this.keys.k) || ti.growthJust;
    const sunburstJust = Phaser.Input.Keyboard.JustDown(this.keys.l) || ti.sunburstJust;
    const interactJust = Phaser.Input.Keyboard.JustDown(this.keys.e) || ti.interactJust;

    // Clear one-shot touch flags
    ti.jumpJust = false;
    ti.pulseJust = false;
    ti.growthJust = false;
    ti.sunburstJust = false;
    ti.interactJust = false;

    // Update moving lotus platforms and carry player smoothly
    for (const mp of this.movingPlatforms) {
      mp.prevX = mp.rect.x;
      mp.prevY = mp.rect.y;
      if (mp.axis === 'x') {
        mp.rect.x = mp.baseX + Math.sin(this.t * mp.speed + mp.phase) * mp.dist;
      } else {
        mp.rect.y = mp.baseY + Math.sin(this.t * mp.speed + mp.phase) * mp.dist;
      }
      mp.visual.setPosition(mp.rect.x, mp.rect.y);
      mp.rect.body.updateFromGameObject();
      if (this.player.body.blocked.down && Math.abs(this.player.x - mp.rect.x) < mp.rect.width * 0.52 && Math.abs((this.player.y + 28) - (mp.rect.y - mp.rect.height / 2)) < 14) {
        this.player.bodyObj.x += (mp.rect.x - mp.prevX);
        this.player.bodyObj.y += (mp.rect.y - mp.prevY);
      }
    }

    // Update player & smooth camera look-ahead!
    this.player.update(dt, input);
    const desiredOffsetX = -this.player.facing * 72;
    this.cameras.main.followOffset.x = Phaser.Math.Linear(this.cameras.main.followOffset.x, desiredOffsetX, Math.min(1, 3.8 * dt));

    // Update enemy projectiles (Shadow Sprite orbs & Withered Guardian shockwaves)
    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const pr = this.enemyProjectiles[i];
      pr.sprite.x += pr.vx * dt;
      pr.sprite.y += pr.vy * dt;
      pr.life -= dt;
      if (Phaser.Math.Distance.Between(pr.sprite.x, pr.sprite.y, this.player.x, this.player.y) < 24) {
        pr.sprite.destroy();
        this.enemyProjectiles.splice(i, 1);
        this.triggerHitstop(0.05, 0.42);
        const res = this.player.hurt(pr.sprite.x, 1);
        if (res === 'dead') {
          this.modalOpen = true;
          window.gameUI?.showDefeat();
        }
        continue;
      }
      if (pr.life <= 0) {
        pr.sprite.destroy();
        this.enemyProjectiles.splice(i, 1);
      }
    }

    // Living grass swaying in breeze & bending smoothly as Aru runs past!
    for (const s of this.swayGrass) {
      const dist = Math.abs(this.player.x - s.x);
      let targetBend = Math.sin(this.t * 2.2 + s.phase) * 0.16;
      if (dist < 42 && this.player.y > GROUND_Y - 78) {
        targetBend += (this.player.x < s.x ? 0.55 : -0.55);
      }
      s.bend = Phaser.Math.Linear(s.bend, targetBend, Math.min(1, 10 * dt));
      s.blade.rotation = s.bend;
    }

    // Slanted twilight monsoon rain animation
    for (const r of this.rainDrops) {
      r.drop.y += r.speed * dt;
      r.drop.x -= r.speed * 0.22 * dt;
      if (r.drop.y > GAME_HEIGHT + 20) {
        r.drop.y = -20;
        r.drop.x = Phaser.Math.Between(0, GAME_WIDTH + 180);
      }
    }

    // Blooming Lotus Jump Pads (bouncy petal spring!)
    for (const jp of this.jumpPads) {
      if (jp.cooldown > 0) jp.cooldown -= dt;
      if (jp.cooldown <= 0 && Math.abs(this.player.x - jp.x) < 34 && Math.abs((this.player.y + 28) - jp.y) < 26) {
        jp.cooldown = 0.45;
        this.player.body.setVelocityY(-760);
        this.player.jumpsLeft = 1;
        audio.playDoubleJump();
        Particles.pulseRing(this, jp.x, jp.y, 72, 0xff94b4, 4);
        Particles.burst(this, jp.x, jp.y, 0xffe478, 12, 145);
        this.tweens.add({ targets: jp.c, scaleY: 0.55, scaleX: 1.25, duration: 90, yoyo: true });
      }
    }

    // Abilities & Interactions
    if (pulseJust) this.castLifePulse();
    if (growthJust) this.castNatureGrowth();
    if (sunburstJust) this.castSunlightBurst();
    if (interactJust) this.triggerInteract();

    // Update temporary grown platforms (with clear warning blink in final 1.8s!)
    for (let i = this.tempPlatforms.length - 1; i >= 0; i--) {
      const tp = this.tempPlatforms[i];
      tp.life -= dt;
      if (tp.life < 1.8) {
        tp.plat.setAlpha(0.35 + 0.65 * (Math.sin(this.t * 22) * 0.5 + 0.5));
      }
      if (tp.life <= 0) {
        this.physics.world.removeCollider(tp.collider);
        tp.plat.destroy();
        tp.col.destroy();
        this.tempPlatforms.splice(i, 1);
      }
    }

    // Water fall recovery (safe bounce back with minor splash!)
    if (this.player.y > GAME_HEIGHT + 24) {
      const res = this.player.hurt(this.player.x, 1);
      if (res === 'dead') {
        this.modalOpen = true;
        window.gameUI?.showDefeat();
      } else {
        const cp = gameState.state.checkpoint?.zone === this.zoneId ? gameState.state.checkpoint : this.zone.spawn;
        this.player.teleport(cp.x, Math.min(cp.y, GROUND_Y - 50));
      }
    }

    // Collect Harvest Crystals
    for (const cr of this.collectibles) {
      if (!cr.collected && Phaser.Math.Distance.Between(this.player.x, this.player.y, cr.x, cr.y) < 38) {
        cr.collected = true;
        gameState.state.collectedIds[cr.id] = true;
        gameState.addCrystals(1);
        audio.playCrystal();
        Particles.burst(this, cr.x, cr.y, 0xffe478, 10, 110);
        cr.gem.destroy();
        cr.aura.destroy();
      }
    }

    // Collect Pongal Ingredients
    for (const ing of this.ingredients) {
      if (!ing.collected && Phaser.Math.Distance.Between(this.player.x, this.player.y, ing.x, ing.y) < 44) {
        ing.collected = true;
        gameState.state.ingredients[ing.key] = true;
        audio.playRestore();
        Particles.burst(this, ing.x, ing.y, 0x62f2a0, 16, 145);
        Particles.floatingText(this, ing.x, ing.y - 34, `${ing.icon} ${ing.name}!`, '#ffe885', 16);
        ing.lbl.destroy();
        ing.aura.destroy();
        ing.tag.destroy();
        const cnt = Object.values(gameState.state.ingredients).filter(Boolean).length;
        gameState.setQuestProgress('pongal_feast', cnt, false);
        gameState.notify(`Collected ${ing.name}! (${cnt}/3 Pongal Ingredients)`, 'emerald');
      }
    }

    // Checkpoints activation
    for (const cp of this.checkpoints) {
      if (!cp.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, cp.x, cp.y - 24) < 58) {
        cp.active = true;
        cp.flame.setFillStyle(0x54f096, 1);
        gameState.state.checkpoint = { zone: this.zoneId, x: cp.x, y: cp.y - 52 };
        gameState.heal(6);
        gameState.save();
        audio.playRestore();
        Particles.floatingText(this, cp.x, cp.y - 84, 'CHECKPOINT SAVED', '#8effba', 15);
      }
    }

    // Enemies update & contact
    for (const e of this.enemies) {
      e.update(dt, this.player);
      if (e.alive && Phaser.Math.Distance.Between(this.player.x, this.player.y, e.x, e.y) < (e.type === 'guardian' ? 42 : 30)) {
        // Allow jump-stomp on flying sprites!
        if (e.type === 'sprite' && this.player.body.velocity.y > 60 && this.player.y < e.y - 6) {
          this.player.body.setVelocityY(-390);
          e.takeDamage(1, 'stomp');
        } else {
          const res = this.player.hurt(e.x, 1);
          if (res === 'dead') {
            this.modalOpen = true;
            window.gameUI?.showDefeat();
          }
        }
      }
    }

    // Update contextual interaction prompt
    window.gameUI?.setPrompt(this.getNearbyPrompt());
  }
}
