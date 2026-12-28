export class NPC {
  constructor(scene, kind, x, y, opts = {}) {
    this.scene = scene;
    this.kind = kind; // 'elder' | 'velli' | 'farmer' | 'villager'
    this.name = opts.name || 'Villager';
    this.role = opts.role || 'Festival Keeper';
    this.dialogue = opts.dialogue || ['Restore the golden harvest, Aru!'];
    this.container = scene.add.container(x, y).setDepth(12);
    this.g = scene.add.graphics();
    this.container.add(this.g);
    this.time = Math.random() * 5;
    this.trapped = Boolean(opts.trapped);
    this.happy = Boolean(opts.happy);
    this.draw();

    // Floating name/interaction sparkle
    this.badge = scene.add.text(0, kind === 'velli' ? -72 : -76, opts.badge || '✦', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '18px',
      color: '#ffe38a',
      stroke: '#2b1608',
      strokeThickness: 3
    }).setOrigin(0.5);
    this.container.add(this.badge);
  }

  get x() { return this.container.x; }
  get y() { return this.container.y; }

  draw() {
    const g = this.g;
    g.clear();
    const bob = Math.sin(this.time * 2.8) * 1.6;

    if (this.kind === 'velli') {
      // Sculpted Sacred White Pongal Cattle / Bull (Nandi-inspired, breathing + swishing tail + crimson horn tips + tilak!)
      g.fillStyle(0x201106, 0.3);
      g.fillEllipse(0, 2, 82, 14);
      // Back legs (depth shaded)
      g.fillStyle(0xdcd1be, 1);
      g.fillRoundedRect(-26, -24, 10, 25, 4);
      g.fillRoundedRect(12, -24, 10, 25, 4);
      // Tail swishing gently with dark tuft
      const tailWag = Math.sin(this.time * 3.4) * 5;
      g.lineStyle(3.5, 0xe7dbc6, 1);
      g.beginPath();
      g.moveTo(34, -44 + bob);
      g.lineTo(44, -26 + tailWag);
      g.strokePath();
      g.fillStyle(0x4b321d, 1);
      g.fillCircle(44, -25 + tailWag, 3.8);
      // Cream-white sacred body with soft belly highlight
      g.fillStyle(0xfffaf0, 1);
      g.fillEllipse(0, -39 + bob, 76, 42);
      g.fillStyle(0xefe4cf, 0.55);
      g.fillEllipse(0, -29 + bob, 66, 16);
      // Sacred Nandi shoulder hump
      g.fillStyle(0xfffaf0, 1);
      g.fillEllipse(-14, -56 + bob, 28, 22);
      // Front legs & hooves
      g.fillStyle(0xefe5d3, 1);
      g.fillRoundedRect(-12, -24, 10, 25, 4);
      g.fillRoundedRect(22, -24, 10, 25, 4);
      g.fillStyle(0x5c4128, 1);
      g.fillRect(-26, -3, 10, 4);
      g.fillRect(-12, -3, 10, 4);
      g.fillRect(12, -3, 10, 4);
      g.fillRect(22, -3, 10, 4);
      // Ornate crimson & gold festival saddle drape with diamond embroidery
      g.fillStyle(0xb91c1c, 1);
      g.fillRoundedRect(-10, -54 + bob, 38, 26, 6);
      g.lineStyle(2.5, 0xfbbf24, 1);
      g.strokeRoundedRect(-8, -52 + bob, 34, 22, 5);
      g.fillStyle(0xfde047, 1);
      g.fillTriangle(9, -49 + bob, 17, -41 + bob, 9, -33 + bob);
      g.fillTriangle(9, -49 + bob, 1, -41 + bob, 9, -33 + bob);
      // Gentle head & ear
      g.fillStyle(0xfbf5ea, 1);
      g.fillEllipse(-35, -48 + bob, 30, 23);
      g.fillStyle(0xe5d8c0, 1);
      g.fillEllipse(-24, -53 + bob, 11, 7);
      // Painted festive golden horns with crimson tips
      g.lineStyle(5, 0xe8a320, 1);
      g.beginPath();
      g.moveTo(-36, -56 + bob);
      g.lineTo(-43, -72 + bob);
      g.moveTo(-25, -55 + bob);
      g.lineTo(-20, -70 + bob);
      g.strokePath();
      g.fillStyle(0xdc2626, 1);
      g.fillCircle(-43, -72 + bob, 2.8);
      g.fillCircle(-20, -70 + bob, 2.8);
      // Marigold garland & brass neck bell
      g.lineStyle(3.5, 0xf59e0b, 1);
      g.lineBetween(-29, -39 + bob, -18, -32 + bob);
      g.fillStyle(0xfde047, 1);
      g.fillCircle(-22, -30 + bob, 4.8);
      // Kind dark eye + traditional forehead tilak + soft muzzle
      g.fillStyle(0x28170d, 1);
      g.fillCircle(-39, -49 + bob, 2.5);
      g.fillStyle(0xdc2626, 1);
      g.fillRect(-43, -55 + bob, 2, 5);
      g.fillStyle(0xf0b5a5, 1);
      g.fillEllipse(-47, -44 + bob, 10, 7);
      // Trapping dark vines if trapped
      if (this.trapped) {
        g.lineStyle(5, 0x4b214d, 0.92);
        g.lineBetween(-48, -2, -16, -54);
        g.lineBetween(24, -2, -24, -56);
        g.fillStyle(0xa8385a, 1);
        g.fillCircle(-32, -32, 5);
        g.fillCircle(-12, -40, 5);
      }
      return;
    }

    // Human NPC (Elder Kavya / Farmer Velan / Villager)
    const robeColor = this.kind === 'elder' ? 0xd96e26 : this.kind === 'farmer' ? 0x2e8b57 : 0x3b7cb8;
    const trimColor = 0xffd96a;
    // Shadow
    g.fillStyle(0x1f0f05, 0.28);
    g.fillEllipse(0, 1, 30, 8);
    // Traditional robe / saree
    g.fillStyle(robeColor, 1);
    g.beginPath();
    g.moveTo(-12, -44 - bob);
    g.lineTo(12, -44 - bob);
    g.lineTo(16, -2);
    g.lineTo(-16, -2);
    g.closePath();
    g.fillPath();
    g.fillStyle(trimColor, 1);
    g.fillRect(-15, -7, 30, 3);
    // Shawl
    g.lineStyle(4, this.kind === 'elder' ? 0x34a868 : 0xffcf5c, 0.95);
    g.lineBetween(-11, -40 - bob, 11, -24 - bob);
    // Head
    g.fillStyle(0xcf8959, 1);
    g.fillCircle(0, -54 - bob, 10.5);
    // Hair
    g.fillStyle(this.kind === 'elder' ? 0xe8e1d5 : 0x241610, 1);
    g.fillCircle(0, -57 - bob, 10);
    g.fillStyle(0xcf8959, 1);
    g.fillEllipse(2, -53 - bob, 13, 12);
    // Eyes & warm smile
    g.fillStyle(0x211209, 1);
    g.fillCircle(-1, -54 - bob, 1.5);
    g.fillCircle(5, -54 - bob, 1.5);
    g.fillStyle(0xb83526, 1);
    g.fillCircle(2, -58 - bob, 1.5); // traditional bindi
    // Wooden staff for elder
    if (this.kind === 'elder') {
      g.lineStyle(3.5, 0x6b3b18, 1);
      g.lineBetween(15, -2, 18, -56 - bob);
      g.fillStyle(0x54f096, 1);
      g.fillCircle(18, -59 - bob, 4.5);
    }
  }

  update(dt) {
    this.time += dt;
    this.draw();
    this.badge.y = (this.kind === 'velli' ? -78 : -78) + Math.sin(this.time * 4) * 4;
  }
}
