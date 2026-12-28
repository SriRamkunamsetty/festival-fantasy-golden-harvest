import { Particles } from '../effects/Particles.js';
import { audio } from '../systems/AudioSystem.js';
import { gameState } from '../state/GameState.js';

export class Enemy {
  constructor(scene, type, x, y, opts = {}) {
    this.scene = scene;
    this.type = type; // 'sprite' | 'guardian' | 'vine'
    this.spawnX = x;
    this.spawnY = y;
    this.patrolRange = opts.patrolRange || 110;
    this.alive = true;
    this.cleansed = false;
    this.time = Math.random() * 6;
    this.hitFlash = 0;
    this.attackCooldown = 2.0 + Math.random() * 1.4;
    this.telegraphTimer = 0;
    this.telegraphKind = null;

    if (type === 'sprite') {
      this.hp = 2;
      this.maxHp = 2;
      this.w = 34;
      this.h = 34;
    } else if (type === 'guardian') {
      this.hp = 4;
      this.maxHp = 4;
      this.w = 48;
      this.h = 68;
      this.shielded = true;
    } else {
      this.hp = 1;
      this.maxHp = 1;
      this.w = 40;
      this.h = 74;
    }

    this.container = scene.add.container(x, y).setDepth(13);
    this.g = scene.add.graphics();
    this.container.add(this.g);

    // Optional mini health bar
    this.hpBg = scene.add.rectangle(0, -this.h * 0.72, 36, 5, 0x1b0e08, 0.8).setVisible(false);
    this.hpBar = scene.add.rectangle(0, -this.h * 0.72, 34, 3, 0xff6b52, 1).setVisible(false);
    this.container.add([this.hpBg, this.hpBar]);
    this.draw(0);
  }

  get x() { return this.container.x; }
  get y() { return this.container.y; }

  takeDamage(amount = 1, source = 'pulse') {
    if (!this.alive || this.cleansed) return false;
    if (this.type === 'guardian' && this.shielded) {
      if (source === 'sunburst' || source === 'pulse') {
        this.shielded = false;
        Particles.floatingText(this.scene, this.x, this.y - 52, 'SHIELD BROKEN!', '#ffe17d', 15);
        Particles.burst(this.scene, this.x, this.y, 0xffd96a, 14, 150);
      } else {
        Particles.floatingText(this.scene, this.x, this.y - 46, 'Use [J] or [L]!', '#e2c5ff', 14);
        return false;
      }
    }

    this.hp -= amount;
    this.hitFlash = 0.22;
    audio.playEnemyHit();
    this.hpBg.setVisible(this.hp > 0);
    this.hpBar.setVisible(this.hp > 0);
    this.hpBar.width = Math.max(0, (this.hp / this.maxHp) * 34);
    Particles.burst(this.scene, this.x, this.y, source === 'sunburst' ? 0xffd96a : 0x56f59a, 10, 120);

    if (this.hp <= 0) {
      this.cleanse();
      return true;
    }
    return false;
  }

  cleanse() {
    this.cleansed = true;
    this.alive = false;
    this.hpBg.setVisible(false);
    this.hpBar.setVisible(false);
    gameState.state.defeatedEnemies += 1;
    gameState.addCrystals(this.type === 'guardian' ? 4 : 2);
    audio.playRestore();
    Particles.pulseRing(this.scene, this.x, this.y, 68, 0x56f59a, 4);
    Particles.burst(this.scene, this.x, this.y, 0xffe07a, 16, 165);
    Particles.floatingText(this.scene, this.x, this.y - 36, this.type === 'vine' ? 'BLOOMED! +2◆' : 'CLEANSED! +' + (this.type === 'guardian' ? 4 : 2) + '◆', '#8affbe', 15);

    if (this.type === 'vine') {
      // Transform corrupted vine into a peaceful blooming emerald lotus stalk!
      this.drawBloomedVine();
    } else {
      this.scene.tweens.add({
        targets: this.container,
        alpha: 0,
        scale: 1.4,
        y: this.y - 26,
        duration: 480,
        onComplete: () => this.container.destroy()
      });
    }
  }

  drawBloomedVine() {
    this.g.clear();
    this.g.lineStyle(9, 0x3ac96b, 1);
    this.g.lineBetween(0, 36, 0, -24);
    // Green leaves
    this.g.fillStyle(0x63eb8a, 1);
    this.g.fillEllipse(-12, 8, 22, 10);
    this.g.fillEllipse(12, -2, 22, 10);
    // Radiant lotus blossom on top
    this.g.fillStyle(0xff8095, 1);
    this.g.fillEllipse(-8, -28, 12, 18);
    this.g.fillEllipse(8, -28, 12, 18);
    this.g.fillStyle(0xffd96a, 1);
    this.g.fillCircle(0, -28, 7);
  }

  draw(dt) {
    if (this.cleansed) return;
    this.time += dt;
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);
    const g = this.g;
    g.clear();

    if (this.type === 'sprite') {
      const flap = Math.sin(this.time * 12) * 8;
      // Telegraph warning ring before firing aimed Shadow Orb!
      if (this.telegraphTimer > 0) {
        g.lineStyle(3, 0xff5a7a, 0.85);
        g.strokeCircle(0, 0, 29 + Math.sin(this.time * 28) * 3);
      }
      // Dark shadow aura
      g.fillStyle(0x281438, 0.35);
      g.fillCircle(0, 0, 24);
      // Wings
      g.fillStyle(this.hitFlash > 0 ? 0xffffff : 0x563270, 0.92);
      g.fillTriangle(-4, 0, -24, -12 + flap, -18, 10);
      g.fillTriangle(4, 0, 24, -12 + flap, 18, 10);
      // Body orb
      g.fillStyle(this.hitFlash > 0 ? 0xffffff : 0x2a1438, 1);
      g.fillCircle(0, 0, 14);
      // Glowing amber eyes
      g.fillStyle(0xffb43b, 1);
      g.fillCircle(-5, -2, 3);
      g.fillCircle(5, -2, 3);
    } else if (this.type === 'guardian') {
      const bob = Math.sin(this.time * 3.5) * 3;
      // Shield halo if shielded + telegraph ring before shockwave
      if (this.telegraphTimer > 0) {
        g.lineStyle(4, 0xffa638, 0.92);
        g.strokeCircle(0, -2, 50 + Math.sin(this.time * 26) * 3);
      }
      if (this.shielded) {
        g.lineStyle(3, 0x9b5be8, 0.72);
        g.strokeCircle(0, -2, 42 + Math.sin(this.time * 5) * 2);
      }
      // Heavy ancient stone torso
      g.fillStyle(this.hitFlash > 0 ? 0xffffff : 0x3b2c40, 1);
      g.fillRoundedRect(-20, -28 + bob, 40, 44, 10);
      // Legs
      g.fillStyle(0x251a29, 1);
      g.fillRect(-16, 14, 12, 20);
      g.fillRect(4, 14, 12, 20);
      // Withered vine shoulder armor
      g.fillStyle(0x52394f, 1);
      g.fillCircle(-20, -20 + bob, 11);
      g.fillCircle(20, -20 + bob, 11);
      // Glowing cracked golden mask
      g.fillStyle(0x1f1424, 1);
      g.fillRoundedRect(-12, -32 + bob, 24, 18, 6);
      g.fillStyle(0xff9c38, 1);
      g.fillCircle(-5, -23 + bob, 3);
      g.fillCircle(5, -23 + bob, 3);
      g.lineStyle(2, 0xffd166, 0.9);
      g.lineBetween(-2, -16 + bob, 2, -10 + bob);
    } else {
      // Corrupted snapping vine
      const sway = Math.sin(this.time * 4.5) * 10;
      g.lineStyle(11, this.hitFlash > 0 ? 0xffffff : 0x4b214d, 1);
      g.beginPath();
      g.moveTo(0, 36);
      g.lineTo(sway * 0.6, 6);
      g.lineTo(sway, -28);
      g.strokePath();
      // Thorns
      g.fillStyle(0xa8385a, 1);
      g.fillTriangle(-6, 14, -18, 8, -4, 4);
      g.fillTriangle(6, -2, 18, -8, 4, -12);
      // Corrupted bud head
      g.fillStyle(0x3a143d, 1);
      g.fillCircle(sway, -30, 13);
      g.fillStyle(0xff6b52, 1);
      g.fillCircle(sway, -30, 5);
    }
  }

  update(dt, player) {
    if (!this.alive || this.cleansed) return;
    if (this.type === 'sprite') {
      const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
      if (dist < 220) {
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        this.container.x += (dx / len) * 92 * dt;
        this.container.y += (dy / len) * 76 * dt;
      } else {
        this.container.x = this.spawnX + Math.sin(this.time * 1.4) * this.patrolRange;
        this.container.y = this.spawnY + Math.cos(this.time * 2.6) * 24;
      }
      // Telegraphed aimed Shadow Orb attack from harvest-festival!
      this.attackCooldown -= dt;
      if (this.telegraphTimer > 0) {
        this.telegraphTimer -= dt;
        if (this.telegraphTimer <= 0 && this.scene.spawnEnemyProjectile) {
          const dx = player.x - this.x;
          const dy = player.y - this.y;
          const len = Math.max(1, Math.hypot(dx, dy));
          this.scene.spawnEnemyProjectile(this.x, this.y, (dx / len) * 245, (dy / len) * 245, 'orb');
          this.attackCooldown = 3.2;
        }
      } else if (dist < 290 && this.attackCooldown <= 0) {
        this.telegraphTimer = 0.52;
      }
    } else if (this.type === 'guardian') {
      this.container.x = this.spawnX + Math.sin(this.time * 0.85) * this.patrolRange;
      const dist = Math.abs(player.x - this.x);
      this.attackCooldown -= dt;
      if (this.telegraphTimer > 0) {
        this.telegraphTimer -= dt;
        if (this.telegraphTimer <= 0 && this.scene.spawnEnemyProjectile) {
          const dir = player.x < this.x ? -1 : 1;
          this.scene.spawnEnemyProjectile(this.x, this.y + 22, dir * 235, 0, 'shockwave');
          this.attackCooldown = 3.6;
        }
      } else if (dist < 250 && this.attackCooldown <= 0) {
        this.telegraphTimer = 0.65;
      }
    }
    this.draw(dt);
  }
}
