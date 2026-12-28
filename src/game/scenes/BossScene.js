import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, ABILITIES } from '../constants.js';
import { buildParallaxBackground, drawTraditionalLamp } from '../effects/EnvironmentPainter.js';
import { Particles, showZoneBanner } from '../effects/Particles.js';
import { Player } from '../entities/Player.js';
import { Boss } from '../entities/Boss.js';
import { gameState } from '../state/GameState.js';
import { audio } from '../systems/AudioSystem.js';

const ARENA_Y = 585;

export class BossScene extends Phaser.Scene {
  constructor() {
    super('BossScene');
  }

  create() {
    gameState.state.currentZone = 'sun_sanctuary';
    gameState.unlockZone('sun_sanctuary');
    audio.setMood('boss');
    audio.playBossRoar();

    this.physics.world.setBounds(0, 0, GAME_WIDTH, GAME_HEIGHT);
    buildParallaxBackground(this, GAME_WIDTH, GAME_HEIGHT, 'sanctuary');

    // Arena golden temple floor
    this.platforms = this.physics.add.staticGroup();
    const g = this.add.graphics().setDepth(2);
    g.fillStyle(0x3a2018, 1);
    g.fillRect(0, ARENA_Y, GAME_WIDTH, GAME_HEIGHT - ARENA_Y);
    g.fillStyle(0xd6963a, 1);
    g.fillRect(0, ARENA_Y - 5, GAME_WIDTH, 14);
    g.fillStyle(0xffe082, 0.72);
    g.fillRect(0, ARENA_Y - 5, GAME_WIDTH, 4);
    this.platforms.add(this.add.rectangle(GAME_WIDTH / 2, ARENA_Y + 60, GAME_WIDTH, 120, 0x000000, 0));

    // Giant dormant Sun Crystal towering at center back!
    this.sunCrystalAura = this.add.circle(GAME_WIDTH / 2, 235, 96, 0xffa62e, 0.25).setDepth(1).setBlendMode(Phaser.BlendModes.ADD);
    this.sunCrystal = this.add.polygon(GAME_WIDTH / 2, 235, [0, -78, 42, 0, 0, 78, -42, 0], 0x5d4554, 0.92).setDepth(2);
    this.sunCrystal.setStrokeStyle(4, 0xffc85c, 0.85);

    // Floating side stone ledges for dodging attacks & casting Sunlight Burst
    [
      { x: 240, y: 455, w: 170 },
      { x: 640, y: 390, w: 185 },
      { x: 1040, y: 455, w: 170 }
    ].forEach((p) => {
      const pg = this.add.graphics().setDepth(3);
      pg.fillStyle(0x523120, 1);
      pg.fillRoundedRect(p.x - p.w / 2, p.y - 12, p.w, 24, 8);
      pg.fillStyle(0xe8a83c, 1);
      pg.fillRoundedRect(p.x - p.w / 2 + 4, p.y - 12, p.w - 8, 7, 4);
      this.platforms.add(this.add.rectangle(p.x, p.y, p.w, 24, 0x000000, 0));
    });

    // Ceremonial lamps framing the sanctuary
    [95, 1185].forEach((lx) => drawTraditionalLamp(this, lx, ARENA_Y, true).container.setDepth(5));

    // Player & Boss
    gameState.heal(6);
    gameState.state.energy = gameState.state.maxEnergy;
    this.player = new Player(this, 210, 500);
    this.physics.add.collider(this.player.bodyObj, this.platforms);

    this.boss = new Boss(this, 940, ARENA_Y - 2);
    this.boss.updateHUD();
    this.ambient = Particles.createAmbientLayer(this, GAME_WIDTH, GAME_HEIGHT, 'sanctuary');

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
      esc: Phaser.Input.Keyboard.KeyCodes.ESC,
      p: Phaser.Input.Keyboard.KeyCodes.P
    });

    this.t = 0;
    this.hitstopTimer = 0;
    this.modalOpen = false;
    this.victoryTriggered = false;
    this.tempPlatforms = [];
    window.activeGameScene = this;

    if (window.gameUI) {
      window.gameUI.showHUD('sun_sanctuary');
      window.gameUI.setBossHUDVisible(true);
    }
    showZoneBanner('sun_sanctuary');
  }

  castLifePulse() {
    if (gameState.state.cooldowns.pulse > 0) return;
    if (!gameState.spendEnergy(ABILITIES.pulse.cost)) return;
    gameState.state.cooldowns.pulse = ABILITIES.pulse.cooldown;
    this.player.triggerCast(0x54f096, 0.36);
    audio.playLifePulse();
    Particles.pulseRing(this, this.player.x, this.player.y, 185, 0x4ef093, 6);
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, this.boss.x, this.boss.y - 68) < 230) {
      this.hitstopTimer = 0.05;
      const defeated = this.boss.takeDamage(14, 'pulse');
      if (defeated) this.beginVictorySequence();
    }
  }

  castNatureGrowth() {
    if (gameState.state.cooldowns.growth > 0) return;
    if (!gameState.spendEnergy(ABILITIES.growth.cost)) return;
    gameState.state.cooldowns.growth = ABILITIES.growth.cooldown;
    this.player.triggerCast(0x7eff96, 0.32);
    audio.playGrowth();
    const px = Phaser.Math.Clamp(this.player.x + this.player.facing * 88, 90, GAME_WIDTH - 90);
    const py = this.player.y + 18;
    const plat = this.add.ellipse(px, py, 120, 22, 0x45d67c, 0.92).setDepth(7);
    const col = this.add.rectangle(px, py, 114, 18, 0x00ff00, 0);
    this.physics.add.existing(col, true);
    const collider = this.physics.add.collider(this.player.bodyObj, col);
    this.tempPlatforms.push({ plat, col, collider, life: 5.5 });
  }

  castSunlightBurst() {
    if (!gameState.state.abilities.sunburst) {
      // Allow emergency sun-channel in the Sanctuary even if player fast-traveled early!
      gameState.state.abilities.sunburst = true;
      gameState.notify('☼ The Sanctuary awakened Sunlight Burst [L]!', 'sun');
    }
    if (gameState.state.cooldowns.sunburst > 0) return;
    if (!gameState.spendEnergy(ABILITIES.sunburst.cost)) return;
    gameState.state.cooldowns.sunburst = ABILITIES.sunburst.cooldown;
    this.player.triggerCast(0xffd96a, 0.42);
    audio.playSunBurst();

    const dir = this.player.facing;
    const beam = this.add.rectangle(this.player.x + dir * 210, this.player.y - 6, 380, 30, 0xffe87a, 0.88)
      .setDepth(21).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: beam, alpha: 0, scaleY: 0.2, duration: 380, onComplete: () => beam.destroy() });

    const dx = this.boss.x - this.player.x;
    if (dx * dir > -40 && Math.abs(dx) < 420 && Math.abs(this.boss.y - 68 - this.player.y) < 160) {
      this.hitstopTimer = 0.06;
      const defeated = this.boss.takeDamage(18, 'sunburst');
      if (defeated) this.beginVictorySequence();
    }
  }

  beginVictorySequence() {
    if (this.victoryTriggered) return;
    this.victoryTriggered = true;
    this.player.celebrating = true;
    gameState.state.victory = true;
    gameState.setQuestProgress('defeat_guardian', 1, true);
    gameState.unlockAchievement('harvest_hero');
    gameState.save();

    // Giant Sun Crystal bursts back into radiant gold!
    this.sunCrystal.setFillStyle(0xffe985, 1);
    this.sunCrystalAura.setFillStyle(0xffe87a, 0.72);
    this.tweens.add({ targets: this.sunCrystalAura, scale: 2.6, duration: 1600, ease: 'Cubic.Out' });
    Particles.floatingText(this, GAME_WIDTH / 2, 175, 'SUN CRYSTAL RESTORED!', '#fff0a3', 28);

    this.time.delayedCall(2200, () => {
      window.gameUI?.setBossHUDVisible(false);
      this.scene.start('VictoryScene');
    });
  }

  respawnAtCheckpoint() {
    gameState.heal(6);
    gameState.state.energy = gameState.state.maxEnergy;
    this.scene.restart();
  }

  update(time, delta) {
    const dt = Math.min(0.05, delta / 1000);
    this.t += dt;
    this.ambient.update(this.t, dt);
    if (this.modalOpen) {
      this.player.body.setVelocityX(0);
      return;
    }
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return;
    }

    gameState.state.playTimeSec += dt;
    gameState.regenEnergy(dt);

    // Pause/Map/Inventory hotkeys are handled globally by UIManager.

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
    ti.jumpJust = ti.pulseJust = ti.growthJust = ti.sunburstJust = ti.interactJust = false;

    this.player.update(dt, input);
    if (!this.victoryTriggered) {
      if (pulseJust) this.castLifePulse();
      if (growthJust) this.castNatureGrowth();
      if (sunburstJust) this.castSunlightBurst();
    }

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

    this.boss.update(dt, this.player);
    if (gameState.state.hp <= 0 && !this.modalOpen) {
      this.modalOpen = true;
      window.gameUI?.showDefeat();
    }
  }
}
