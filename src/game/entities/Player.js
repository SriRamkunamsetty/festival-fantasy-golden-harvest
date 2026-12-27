import { audio } from '../systems/AudioSystem.js';
import { Particles } from '../effects/Particles.js';
import { gameState } from '../state/GameState.js';

export class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    // Physics anchor (invisible rectangle body)
    this.bodyObj = scene.add.rectangle(x, y, 28, 56, 0x00ff00, 0);
    scene.physics.add.existing(this.bodyObj);
    this.body = this.bodyObj.body;
    this.body.setCollideWorldBounds(true);
    this.body.setGravityY(1080);
    this.body.setMaxVelocity(420, 920);
    this.body.setDragX(0);

    // Visual articulated rig container
    this.rig = scene.add.container(x, y + 28).setDepth(15);
    this.facing = 1;
    this.jumpsLeft = 2;
    this.coyoteTimer = 0;
    this.jumpBuffer = 0;
    this.wasGrounded = false;
    this.invulnTimer = 0;
    this.castTimer = 0;
    this.castColor = 0x54f096;
    this.stepTimer = 0;
    this.animTime = 0;
    this.celebrating = false;

    // Multi-segment scarf trail in world space
    this.scarfPts = [];
    for (let i = 0; i < 6; i++) this.scarfPts.push({ x: x - i * 8, y: y - 6 });
    this.scarfG = scene.add.graphics().setDepth(14);
    this.bodyG = scene.add.graphics();
    this.rig.add(this.bodyG);

    // Glowing nature crystal floating beside Aru
    this.crystalAura = scene.add.circle(x + 22, y - 6, 13, 0x4ef093, 0.25)
      .setDepth(16).setBlendMode(Phaser.BlendModes.ADD);
    this.crystal = scene.add.polygon(x + 22, y - 6, [0, -8, 5, 0, 0, 8, -5, 0], 0x8dffbe, 0.95)
      .setDepth(17);

    // Soft ground shadow
    this.shadow = scene.add.ellipse(x, y + 28, 34, 9, 0x1a0c04, 0.35).setDepth(6);
  }

  get x() { return this.bodyObj.x; }
  get y() { return this.bodyObj.y; }

  teleport(x, y) {
    this.bodyObj.setPosition(x, y);
    this.body.setVelocity(0, 0);
    for (let i = 0; i < this.scarfPts.length; i++) {
      this.scarfPts[i].x = x - this.facing * i * 7;
      this.scarfPts[i].y = y - 8;
    }
  }

  triggerCast(color = 0x54f096, duration = 0.34) {
    this.castTimer = duration;
    this.castColor = color;
    this.crystalAura.setFillStyle(color, 0.55);
    this.crystal.setFillStyle(color === 0xffd96a ? 0xfff0a0 : 0x9bffc8, 1);
  }

  hurt(fromX, amount = 1) {
    if (this.invulnTimer > 0 || this.celebrating) return false;
    this.invulnTimer = 1.15;
    const hp = gameState.damage(amount);
    audio.playHurt();
    this.scene.cameras.main.shake(180, 0.009);
    const dir = this.x >= fromX ? 1 : -1;
    this.body.setVelocity(dir * 260, -340);
    Particles.burst(this.scene, this.x, this.y, 0xff7060, 12, 160);
    Particles.floatingText(this.scene, this.x, this.y - 42, `-${amount}`, '#ff8a7a', 19);
    if (hp <= 0) {
      return 'dead';
    }
    return 'hurt';
  }

  update(dt, input) {
    this.animTime += dt;
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.castTimer > 0) this.castTimer = Math.max(0, this.castTimer - dt);

    const grounded = this.body.blocked.down || this.body.touching.down;
    if (grounded) {
      this.coyoteTimer = 0.12;
      this.jumpsLeft = 2;
      if (!this.wasGrounded) {
        // Landing squash!
        audio.playLand();
        this.rig.setScale(this.facing * 1.18, 0.82);
        Particles.burst(this.scene, this.x, this.y + 26, 0xffe4a8, 5, 65);
      }
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }
    this.wasGrounded = grounded;

    // Horizontal movement
    const speed = 290;
    let moveDir = 0;
    if (!this.celebrating) {
      if (input.left) moveDir -= 1;
      if (input.right) moveDir += 1;
    }

    if (moveDir !== 0) {
      this.facing = moveDir;
      const targetVx = moveDir * speed;
      const accel = grounded ? 16 : 11;
      this.body.setVelocityX(Phaser.Math.Linear(this.body.velocity.x, targetVx, Math.min(1, accel * dt)));
      if (grounded) {
        this.stepTimer -= dt;
        if (this.stepTimer <= 0) {
          audio.playStep();
          Particles.burst(this.scene, this.x - this.facing * 8, this.y + 27, 0xf2d99d, 2, 34);
          this.stepTimer = 0.27;
        }
      }
    } else {
      const decel = grounded ? 18 : 6;
      this.body.setVelocityX(Phaser.Math.Linear(this.body.velocity.x, 0, Math.min(1, decel * dt)));
    }

    // Jump buffering & Double Jump
    if (input.jumpJust && !this.celebrating) {
      this.jumpBuffer = 0.13;
    } else {
      this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    }

    if (this.jumpBuffer > 0) {
      if (this.coyoteTimer > 0) {
        this.body.setVelocityY(-545);
        this.coyoteTimer = 0;
        this.jumpBuffer = 0;
        this.jumpsLeft = 1;
        this.rig.setScale(this.facing * 0.84, 1.18);
        audio.playJump();
        Particles.burst(this.scene, this.x, this.y + 26, 0xfff0c0, 6, 80);
      } else if (this.jumpsLeft > 0) {
        this.body.setVelocityY(-505);
        this.jumpBuffer = 0;
        this.jumpsLeft -= 1;
        this.rig.setScale(this.facing * 0.82, 1.2);
        audio.playDoubleJump();
        Particles.pulseRing(this.scene, this.x, this.y + 18, 46, 0x56f59a, 3);
        Particles.burst(this.scene, this.x, this.y + 20, 0x7affb2, 9, 105);
      }
    }

    // Variable jump height cut
    if (!input.jumpHold && this.body.velocity.y < -220) {
      this.body.setVelocityY(this.body.velocity.y * 0.9);
    }

    // Recover squash & stretch smoothly
    const sx = Phaser.Math.Linear(Math.abs(this.rig.scaleX), 1, Math.min(1, 13 * dt));
    const sy = Phaser.Math.Linear(this.rig.scaleY, 1, Math.min(1, 13 * dt));
    this.rig.setScale(this.facing * sx, sy);
    this.rig.setPosition(this.x, this.y + 28);
    this.rig.setAlpha(this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 0 ? 0.45 : 1);

    // Shadow tracking
    this.shadow.setPosition(this.x, this.y + 29);
    this.shadow.setScale(grounded ? 1 : 0.65, 1);
    this.shadow.setAlpha(grounded ? 0.36 : 0.16);

    // Update scarf trail physics
    this.scarfPts[0].x = this.x - this.facing * 4;
    this.scarfPts[0].y = this.y - 6;
    for (let i = 1; i < this.scarfPts.length; i++) {
      const prev = this.scarfPts[i - 1];
      const pt = this.scarfPts[i];
      const windX = -this.facing * 8 - this.body.velocity.x * 0.02 + Math.sin(this.animTime * 5 + i) * 3;
      const windY = Math.cos(this.animTime * 6 + i * 0.7) * 2.5 + 1.5;
      pt.x = Phaser.Math.Linear(pt.x, prev.x + windX, Math.min(1, 18 * dt));
      pt.y = Phaser.Math.Linear(pt.y, prev.y + windY, Math.min(1, 16 * dt));
    }

    // Draw crimson ceremonial cape + glowing emerald nature scarf
    this.scarfG.clear();
    // Outer warm crimson sash (matches concept art!)
    this.scarfG.lineStyle(9, 0xc83928, 0.92);
    this.scarfG.beginPath();
    this.scarfG.moveTo(this.scarfPts[0].x, this.scarfPts[0].y + 2);
    for (let i = 1; i < this.scarfPts.length; i++) {
      this.scarfG.lineTo(this.scarfPts[i].x, this.scarfPts[i].y + i * 1.4);
    }
    this.scarfG.strokePath();
    // Gold scarf edge shimmer
    this.scarfG.lineStyle(2, 0xffd96a, 0.85);
    this.scarfG.beginPath();
    this.scarfG.moveTo(this.scarfPts[0].x, this.scarfPts[0].y - 1);
    for (let i = 1; i < this.scarfPts.length; i++) {
      this.scarfG.lineTo(this.scarfPts[i].x, this.scarfPts[i].y + i * 1.0 - 2);
    }
    this.scarfG.strokePath();
    // Smaller glowing emerald nature scarf ribbon (prompt detail!)
    this.scarfG.lineStyle(5, 0x3de080, 0.95);
    this.scarfG.beginPath();
    this.scarfG.moveTo(this.scarfPts[0].x, this.scarfPts[0].y - 1);
    for (let i = 1; i < 4; i++) {
      this.scarfG.lineTo(this.scarfPts[i].x, this.scarfPts[i].y - 4 + Math.sin(this.animTime * 8 + i) * 2);
    }
    this.scarfG.strokePath();

    // Orbiting nature crystal
    const targetCx = this.x + this.facing * (this.castTimer > 0 ? 30 : 21);
    const targetCy = this.y - 6 + Math.sin(this.animTime * 3.8) * 5;
    this.crystal.setPosition(Phaser.Math.Linear(this.crystal.x, targetCx, 0.25), Phaser.Math.Linear(this.crystal.y, targetCy, 0.25));
    this.crystal.angle = Math.sin(this.animTime * 3) * 14;
    this.crystalAura.setPosition(this.crystal.x, this.crystal.y);
    if (this.castTimer <= 0) {
      this.crystalAura.setFillStyle(0x4ef093, 0.24 + 0.1 * Math.sin(this.animTime * 4));
      this.crystal.setFillStyle(0x8dffbe, 0.95);
    }

    // Draw articulated Aru silhouette
    this.drawCharacter(grounded, Math.abs(this.body.velocity.x));
  }

  drawCharacter(grounded, speedX) {
    const g = this.bodyG;
    g.clear();
    const isMoving = speedX > 25;
    const cycle = this.animTime * (speedX > 180 ? 13 : 9);
    const bob = grounded ? (isMoving ? Math.abs(Math.sin(cycle)) * 3.5 : Math.sin(this.animTime * 3.2) * 1.4) : 0;
    const stride = grounded ? (isMoving ? Math.sin(cycle) * 9 : 0) : 7;

    // Back leg
    g.fillStyle(0xb5744a, 1);
    g.fillRoundedRect(-7 - stride * 0.6, -15, 7, 15, 3);
    // Back sandal
    g.fillStyle(0x5b3216, 1);
    g.fillRect(-8 - stride * 0.6, -3, 9, 3.5);

    // Traditional white veshti / dhoti skirt flowing with movement
    g.fillStyle(0xf8ecd0, 1);
    g.beginPath();
    g.moveTo(-10, -29 - bob);
    g.lineTo(10, -29 - bob);
    g.lineTo(13 + (isMoving ? -3 : 0), -11 - bob * 0.5);
    g.lineTo(-14 + (isMoving ? -5 : 0), -11 - bob * 0.5);
    g.closePath();
    g.fillPath();
    // Gold & crimson temple border along veshti hem
    g.fillStyle(0xd99b26, 1);
    g.fillRect(-13 + (isMoving ? -4 : 0), -14 - bob * 0.5, 25, 3);
    g.fillStyle(0xb83526, 1);
    g.fillRect(-13 + (isMoving ? -4 : 0), -11 - bob * 0.5, 25, 2);

    // Front leg
    g.fillStyle(0xcf8959, 1);
    g.fillRoundedRect(1 + stride * 0.6, -15, 7, 15, 3);
    g.fillStyle(0x5b3216, 1);
    g.fillRect(1 + stride * 0.6, -3, 9, 3.5);

    // Torso (cream kurta with golden sash belt)
    g.fillStyle(0xfff4d9, 1);
    g.fillRoundedRect(-10, -45 - bob, 20, 20, 6);
    // Red-gold waist sash
    g.fillStyle(0xb83424, 1);
    g.fillRect(-11, -30 - bob, 22, 5);
    g.fillStyle(0xffd96a, 1);
    g.fillRect(-11, -26 - bob, 22, 1.5);
    // Emerald collar clasp
    g.fillStyle(0x3ad67c, 1);
    g.fillCircle(0, -43 - bob, 3);

    // Casting / swinging front arm
    const armRaise = this.castTimer > 0 ? -10 : this.celebrating ? -18 : (isMoving ? Math.sin(cycle) * 4 : 0);
    g.lineStyle(6, 0xd48e5e, 1);
    g.lineBetween(4, -40 - bob, 14 + (this.castTimer > 0 ? 5 : 0), -30 - bob + armRaise);
    // Glowing palm orb when casting
    if (this.castTimer > 0) {
      g.fillStyle(this.castColor, 0.9);
      g.fillCircle(20, -40 - bob, 6);
    }

    // Head
    const hx = 1;
    const hy = -57 - bob;
    g.fillStyle(0xd99262, 1);
    g.fillCircle(hx, hy, 11.5);
    // Wavy expressive dark hair
    g.fillStyle(0x21140f, 1);
    g.fillCircle(hx - 2, hy - 3, 11);
    g.fillCircle(hx - 8, hy - 1, 6.5);
    g.fillCircle(hx + 5, hy - 8, 6.5);
    g.fillCircle(hx - 5, hy - 9, 6);
    // Face mask (warm sunlit front cheek)
    g.fillStyle(0xd99262, 1);
    g.fillEllipse(hx + 3.5, hy + 1, 13, 14);
    // Subtle cheek blush
    g.fillStyle(0xd96852, 0.35);
    g.fillEllipse(hx + 5, hy + 4, 4, 2.2);
    // Gold hairband + emerald gem
    g.lineStyle(2, 0xffd96a, 1);
    g.lineBetween(hx - 7, hy - 6, hx + 9, hy - 5);
    g.fillStyle(0x54f096, 1);
    g.fillCircle(hx + 6, hy - 5.5, 2.2);

    // Expressive eyes (periodic blink!)
    const blinking = Math.sin(this.animTime * 1.1) > 0.985;
    if (blinking) {
      g.lineStyle(1.6, 0x241309, 1);
      g.lineBetween(hx + 4, hy + 0.5, hx + 8, hy + 0.5);
    } else {
      g.fillStyle(0xffffff, 1);
      g.fillEllipse(hx + 6, hy, 4.2, 5);
      g.fillStyle(0x211209, 1);
      g.fillCircle(hx + 6.8, hy + 0.2, 2.2);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(hx + 6.2, hy - 0.8, 0.9);
    }
    // Smile
    g.lineStyle(1.4, 0x6e351c, 1);
    g.lineBetween(hx + 4, hy + 6.5, hx + 7.5, hy + 5.8);
  }

  destroy() {
    this.bodyObj.destroy();
    this.rig.destroy();
    this.scarfG.destroy();
    this.crystalAura.destroy();
    this.crystal.destroy();
    this.shadow.destroy();
  }
}
