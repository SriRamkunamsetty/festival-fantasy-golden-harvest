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
      // Sacred White Pongal Cattle / Bull (Nandi-inspired, matching concept art!)
      g.fillStyle(0x201106, 0.28);
      g.fillEllipse(0, 2, 74, 14);
      // Legs
      g.fillStyle(0xefe4d0, 1);
      g.fillRect(-26, -24, 9, 25);
      g.fillRect(-10, -24, 9, 25);
      g.fillRect(10, -24, 9, 25);
      g.fillRect(22, -24, 9, 25);
      // Hooves
      g.fillStyle(0x755233, 1);
      g.fillRect(-27, -3, 11, 4);
      g.fillRect(-11, -3, 11, 4);
      g.fillRect(9, -3, 11, 4);
      g.fillRect(21, -3, 11, 4);
      // Cream-white sacred body
      g.fillStyle(0xfff6e5, 1);
      g.fillRoundedRect(-33, -52 + bob, 66, 32, 14);
      // Shoulder hump
      g.fillCircle(-12, -52 + bob, 14);
      // Ornate crimson & gold Pongal saddlecloth!
      g.fillStyle(0xc63326, 1);
      g.fillRoundedRect(-10, -52 + bob, 36, 23, 6);
      g.lineStyle(2.5, 0xffd96a, 1);
      g.strokeRoundedRect(-8, -50 + bob, 32, 19, 5);
      g.fillStyle(0xffd96a, 1);
      g.fillCircle(8, -40 + bob, 4);
      // Gentle head
      g.fillStyle(0xfff6e5, 1);
      g.fillEllipse(-34, -46 + bob, 26, 22);
      // Painted festive horns with golden caps!
      g.lineStyle(5, 0xe8b544, 1);
      g.beginPath();
      g.moveTo(-36, -54 + bob);
      g.lineTo(-42, -68 + bob);
      g.moveTo(-26, -54 + bob);
      g.lineTo(-22, -67 + bob);
      g.strokePath();
      g.fillStyle(0x46d47d, 1);
      g.fillCircle(-42, -68 + bob, 3);
      g.fillCircle(-22, -67 + bob, 3);
      // Brass neck bell & marigold garland
      g.lineStyle(3, 0xff9f2e, 1);
      g.lineBetween(-28, -37 + bob, -18, -31 + bob);
      g.fillStyle(0xffd96a, 1);
      g.fillCircle(-22, -29 + bob, 4.5);
      // Kind dark eye
      g.fillStyle(0x28170d, 1);
      g.fillCircle(-38, -47 + bob, 2.5);
      // Soft pink muzzle
      g.fillStyle(0xf0b5a5, 1);
      g.fillEllipse(-45, -42 + bob, 9, 7);
      // Tail
      g.lineStyle(3, 0xe8d9be, 1);
      g.lineBetween(33, -44 + bob, 42, -28 + Math.sin(this.time * 4) * 3);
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
