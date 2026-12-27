import { Particles } from '../effects/Particles.js';
import { audio } from '../systems/AudioSystem.js';

// Colossal armored sacred bull boss inspired by the concept art!
export class Boss {
  constructor(scene, x, y) {
    this.scene = scene;
    this.baseX = x;
    this.baseY = y;
    this.maxHp = 100;
    this.hp = 100;
    this.phase = 1; // 1..4 combat, 5 restored!
    this.state = 'idle'; // idle | telegraph_charge | charge | orbs | pillars | vulnerable | restored
    this.stateTimer = 2.0;
    this.vulnerableTimer = 0;
    this.hitFlash = 0;
    this.facing = -1;
    this.time = 0;
    this.projectiles = [];
    this.pillars = [];
    this.chargeDir = -1;
    this.restored = false;

    this.container = scene.add.container(x, y).setDepth(14);
    this.g = scene.add.graphics();
    this.aura = scene.add.circle(0, -70, 128, 0xff8c24, 0.22).setBlendMode(Phaser.BlendModes.ADD);
    this.container.add([this.aura, this.g]);
    this.draw();
  }

  get x() { return this.container.x; }
  get y() { return this.container.y; }

  updateHUD() {
    const bar = document.getElementById('boss-bar-fill');
    const tag = document.getElementById('boss-phase-tag');
    if (bar) bar.style.width = `${Math.max(0, (this.hp / this.maxHp) * 100)}%`;
    if (tag) {
      const names = {
        1: 'Phase I · Shadow Fury',
        2: 'Phase II · Solar Storm',
        3: 'Phase III · Earthen Wrath',
        4: 'Phase IV · Awakening Core',
        5: 'Restored!'
      };
      tag.textContent = this.state === 'vulnerable' ? '✦ VULNERABLE — CAST [J] / [L]!' : (names[this.phase] || '');
    }
  }

  takeDamage(amount, source = 'pulse') {
    if (this.restored) return false;
    const multiplier = this.state === 'vulnerable' ? 1.55 : 0.72;
    const dmg = Math.round(amount * multiplier * (source === 'sunburst' ? 1.35 : 1));
    this.hp = Math.max(0, this.hp - dmg);
    this.hitFlash = 0.2;
    audio.playEnemyHit();
    this.scene.cameras.main.shake(120, 0.006);
    Particles.burst(this.scene, this.x + this.facing * 20, this.y - 72, source === 'sunburst' ? 0xffe478 : 0x56f59a, 14, 180);
    Particles.floatingText(this.scene, this.x, this.y - 165, `-${dmg}${this.state === 'vulnerable' ? ' CRIT!' : ''}`, this.state === 'vulnerable' ? '#ffe875' : '#9bffca', 20);

    // Phase thresholds
    if (this.hp <= 25) this.phase = 4;
    else if (this.hp <= 52) this.phase = 3;
    else if (this.hp <= 78) this.phase = 2;

    this.updateHUD();
    if (this.hp <= 0) {
      this.triggerRestoration();
      return true;
    }
    return false;
  }

  triggerRestoration() {
    this.restored = true;
    this.state = 'restored';
    this.phase = 5;
    this.clearHazards();
    audio.playVictory();
    this.updateHUD();
    Particles.pulseRing(this.scene, this.x, this.y - 70, 320, 0xffe478, 8);
    Particles.pulseRing(this.scene, this.x, this.y - 70, 220, 0x56f59a, 6);
    Particles.burst(this.scene, this.x, this.y - 80, 0xffe07d, 40, 280);
    this.draw();
  }

  clearHazards() {
    this.projectiles.forEach((p) => p.sprite.destroy());
    this.projectiles = [];
    this.pillars.forEach((p) => p.sprite.destroy());
    this.pillars = [];
  }

  spawnOrbs() {
    const count = this.phase >= 3 ? 5 : 3;
    audio.playBossRoar();
    for (let i = 0; i < count; i++) {
      const ang = Math.PI + (i - (count - 1) / 2) * 0.28;
      const orb = this.scene.add.circle(this.x - 40, this.y - 95, 13, 0xff7b29, 0.95).setDepth(16);
      orb.setStrokeStyle(3, 0xfff0a3, 0.95);
      orb.setBlendMode(Phaser.BlendModes.ADD);
      const spd = 250 + this.phase * 28;
      this.projectiles.push({
        sprite: orb,
        vx: Math.cos(ang) * spd * (this.facing === 1 ? -1 : 1),
        vy: Math.sin(ang) * spd * 0.25 + (i - 1) * 40,
        life: 4.5
      });
    }
  }

  spawnPillars(playerX) {
    audio.playBossRoar();
    const xs = [playerX - 180, playerX, playerX + 180].map((v) => Phaser.Math.Clamp(v, 140, 1140));
    xs.forEach((px) => {
      const warn = this.scene.add.rectangle(px, this.baseY - 40, 44, 180, 0xffa62e, 0.25).setDepth(11);
      const pillar = { sprite: warn, x: px, active: false, timer: 0.72, life: 1.55 };
      this.pillars.push(pillar);
    });
  }

  draw() {
    const g = this.g;
    g.clear();
    const bob = Math.sin(this.time * (this.state === 'vulnerable' ? 6 : 2.6)) * (this.restored ? 2.5 : 4);
    const goldColor = this.restored ? 0xffe47a : (this.state === 'vulnerable' ? 0x54f096 : 0xffae34);
    const bodyCol = this.hitFlash > 0 ? 0xffffff : (this.restored ? 0xf7ecd2 : 0x3b2833);
    const darkArmor = this.restored ? 0xd9a13b : 0x261822;

    this.aura.setFillStyle(this.restored ? 0xffe47a : (this.state === 'vulnerable' ? 0x54f096 : 0xff7b29), this.restored ? 0.35 : 0.22);

    // Massive golden energy halo behind the guardian!
    g.lineStyle(5, goldColor, 0.65);
    g.strokeCircle(0, -82 + bob, 92 + Math.sin(this.time * 4) * 5);

    // Shadow base
    g.fillStyle(0x160904, 0.45);
    g.fillEllipse(0, 4, 165, 22);

    // Legs (four massive stone-bronze pillars)
    g.fillStyle(darkArmor, 1);
    g.fillRoundedRect(-66, -48, 24, 52, 6);
    g.fillRoundedRect(-30, -44, 22, 48, 6);
    g.fillRoundedRect(14, -44, 22, 48, 6);
    g.fillRoundedRect(46, -48, 24, 52, 6);

    // Huge muscular bull torso
    g.fillStyle(bodyCol, 1);
    g.fillRoundedRect(-74, -124 + bob, 148, 86, 28);
    // Hump / armored ridge
    g.fillStyle(darkArmor, 1);
    g.fillCircle(-34, -126 + bob, 32);

    // Glowing sacred crack lines across armor!
    g.lineStyle(3.5, goldColor, 0.95);
    g.lineBetween(-44, -112 + bob, -18, -76 + bob);
    g.lineBetween(-18, -76 + bob, 18, -94 + bob);
    g.lineBetween(18, -94 + bob, 50, -70 + bob);
    g.lineBetween(0, -116 + bob, 12, -62 + bob);

    // Sun emblem on flank
    g.fillStyle(goldColor, 0.9);
    g.fillCircle(22, -88 + bob, 11);

    // Colossal head
    g.fillStyle(bodyCol, 1);
    g.fillEllipse(-78, -104 + bob, 64, 58);
    g.fillStyle(darkArmor, 1);
    g.fillEllipse(-76, -122 + bob, 52, 24);

    // Sweeping giant golden horns!
    g.lineStyle(11, this.restored ? 0xffe47a : 0xf0a630, 1);
    g.beginPath();
    g.moveTo(-68, -126 + bob);
    g.lineTo(-92, -162 + bob);
    g.lineTo(-76, -178 + bob);
    g.strokePath();
    g.beginPath();
    g.moveTo(-88, -122 + bob);
    g.lineTo(-118, -152 + bob);
    g.lineTo(-108, -172 + bob);
    g.strokePath();

    // Glowing eyes
    g.fillStyle(this.restored ? 0x3ed97a : (this.state === 'vulnerable' ? 0x7affb2 : 0xffdf70), 1);
    g.fillCircle(-94, -106 + bob, 5.5);

    // Snort ring / chest core when vulnerable
    if (this.state === 'vulnerable') {
      g.fillStyle(0x54f096, 0.85);
      g.fillCircle(-26, -86 + bob, 16 + Math.sin(this.time * 12) * 3);
    }

    this.container.setScale(this.facing === -1 ? 1 : -1, 1);
  }

  update(dt, player) {
    this.time += dt;
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);

    // Update projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.sprite.x += p.vx * dt;
      p.sprite.y += p.vy * dt;
      p.life -= dt;
      if (Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, player.x, player.y) < 28) {
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
        player.hurt(p.sprite.x, 1);
        continue;
      }
      if (p.life <= 0 || p.sprite.x < -60 || p.sprite.x > 1340) {
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
      }
    }

    // Update hazard pillars
    for (let i = this.pillars.length - 1; i >= 0; i--) {
      const pl = this.pillars[i];
      pl.timer -= dt;
      if (!pl.active && pl.timer <= 0) {
        pl.active = true;
        pl.sprite.setFillStyle(0xff7e26, 0.88);
        pl.sprite.setStrokeStyle(3, 0xfff0a3, 1);
        Particles.burst(this.scene, pl.x, this.baseY, 0xffaa38, 12, 160);
      }
      if (pl.active) {
        pl.life -= dt;
        if (Math.abs(player.x - pl.x) < 26 && player.y > this.baseY - 175) {
          player.hurt(pl.x, 1);
        }
        if (pl.life <= 0) {
          pl.sprite.destroy();
          this.pillars.splice(i, 1);
        }
      }
    }

    if (this.restored) {
      this.draw();
      return;
    }

    this.stateTimer -= dt;
    if (this.state === 'idle') {
      this.facing = player.x < this.x ? -1 : 1;
      if (this.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.4) {
          this.state = 'telegraph_charge';
          this.stateTimer = 0.72;
          this.chargeDir = this.facing;
          Particles.floatingText(this.scene, this.x, this.y - 175, '!', '#ffaa44', 28);
        } else if (roll < 0.72) {
          this.state = 'orbs';
          this.spawnOrbs();
          this.stateTimer = 1.65;
        } else {
          this.state = 'pillars';
          this.spawnPillars(player.x);
          this.stateTimer = 2.0;
        }
      }
    } else if (this.state === 'telegraph_charge') {
      this.container.x += Math.sin(this.time * 45) * 2;
      if (this.stateTimer <= 0) {
        this.state = 'charge';
        this.stateTimer = 1.15;
        audio.playBossRoar();
      }
    } else if (this.state === 'charge') {
      this.container.x += this.chargeDir * (310 + this.phase * 30) * dt;
      this.container.x = Phaser.Math.Clamp(this.container.x, 150, 1120);
      if (this.stateTimer <= 0) {
        this.state = 'vulnerable';
        this.stateTimer = 2.8;
        this.updateHUD();
        Particles.floatingText(this.scene, this.x, this.y - 178, 'STAGGERED! ATTACK NOW!', '#7affb2', 16);
      }
    } else if (this.state === 'orbs' || this.state === 'pillars') {
      if (this.stateTimer <= 0) {
        this.state = 'vulnerable';
        this.stateTimer = 2.4;
        this.updateHUD();
      }
    } else if (this.state === 'vulnerable') {
      if (this.stateTimer <= 0) {
        this.state = 'idle';
        this.stateTimer = 1.3;
        this.updateHUD();
      }
    }

    // Contact damage
    if (!this.restored && this.state !== 'vulnerable') {
      if (Math.abs(player.x - this.x) < 72 && Math.abs(player.y - (this.y - 68)) < 68) {
        player.hurt(this.x, 1);
      }
    }

    this.draw();
  }
}
