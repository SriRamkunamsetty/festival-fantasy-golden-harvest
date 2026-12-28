// Hand-crafted procedural South Indian fantasy landscape painter for Phaser 3

export function drawGopuram(g, cx, baseY, width, height, mainColor, trimColor, alpha = 1) {
  g.save();
  // Soft sunlit crown aura
  g.fillStyle(trimColor, alpha * 0.14);
  g.fillCircle(cx, baseY - height * 0.62, width * 0.85);
  // Base plinth wall
  g.fillStyle(mainColor, alpha);
  g.fillRect(cx - width * 0.58, baseY - height * 0.22, width * 1.16, height * 0.22);
  g.fillStyle(0x47250e, alpha * 0.35);
  g.fillRect(cx - width * 0.58, baseY - 10, width * 1.16, 10);
  // Central arched doorway with warm temple glow
  g.fillStyle(0x3a1c0b, alpha * 0.9);
  g.fillRoundedRect(cx - width * 0.15, baseY - height * 0.17, width * 0.3, height * 0.17, { tl: 16, tr: 16, bl: 0, br: 0 });
  g.fillStyle(0xffcb47, alpha * 0.36);
  g.fillRoundedRect(cx - width * 0.09, baseY - height * 0.13, width * 0.18, height * 0.13, { tl: 10, tr: 10, bl: 0, br: 0 });

  // 6 Ornate Tiered Dravidian storeys with cylindrical highlight shading & kapota eaves
  const tiers = 6;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const tw = width * (1 - t * 0.56);
    const th = (height * 0.68) / tiers;
    const ty = baseY - height * 0.22 - (i + 1) * th;
    g.fillStyle(mainColor, alpha);
    g.fillRect(cx - tw * 0.5, ty, tw, th + 2);
    // Cylindrical warm center highlight
    g.fillStyle(0xffefc2, alpha * 0.2);
    g.fillRect(cx - tw * 0.24, ty, tw * 0.48, th + 1);
    // Flared golden cornice / overhanging kapota eave
    g.fillStyle(trimColor, alpha * 0.95);
    g.fillRect(cx - tw * 0.55, ty, tw * 1.1, 4);
    g.fillStyle(0x6e3a12, alpha * 0.55);
    g.fillRect(cx - tw * 0.53, ty + 4, tw * 1.06, 2.5);
    g.fillStyle(trimColor, alpha * 0.8);
    g.fillRect(cx - tw * 0.53, ty + th - 3, tw * 1.06, 3);
    // Miniature shrine niches
    const niches = Math.max(2, 6 - i);
    for (let n = 0; n < niches; n++) {
      const nx = cx - tw * 0.38 + (tw * 0.76 * n) / Math.max(1, niches - 1);
      g.fillStyle(0x5b2e12, alpha * 0.65);
      g.fillRoundedRect(nx - 3.5, ty + 7, 7, Math.max(6, th - 12), { tl: 3, tr: 3, bl: 0, br: 0 });
      g.fillStyle(trimColor, alpha * 0.8);
      g.fillRect(nx - 4.5, ty + 6, 9, 2);
    }
  }
  // Curved barrel roof crown (Sala)
  const topY = baseY - height * 0.9;
  const topW = width * 0.44;
  g.fillStyle(trimColor, alpha);
  g.fillRoundedRect(cx - topW * 0.5, topY - 16, topW, 20, { tl: 14, tr: 14, bl: 2, br: 2 });
  // 5 Golden Kalasam finials
  for (let k = -2; k <= 2; k++) {
    const kx = cx + k * (topW * 0.19);
    const ky = topY - 19 + Math.abs(k) * 1.8;
    g.fillStyle(0xfff1a8, alpha);
    g.fillCircle(kx, ky, k === 0 ? 4.2 : 3);
    g.fillTriangle(kx - 2.8, ky, kx + 2.8, ky, kx, ky - (k === 0 ? 11 : 7));
  }
  g.restore();
}

export function drawWaterfallAnimated(scene, x, y, w = 48, h = 210) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillGradientStyle(0xe0f7ff, 0xe0f7ff, 0x2ec8e8, 0x2ec8e8, 0.88);
  g.fillRect(-w * 0.5, 0, w, h);
  g.fillStyle(0xffffff, 0.28);
  g.fillRect(-w * 0.18, 0, w * 0.16, h);
  c.add(g);

  // Falling animated white foam ribbons
  for (let i = 0; i < 5; i++) {
    const fx = -w * 0.36 + (i * w * 0.72) / 4;
    const ribbon = scene.add.rectangle(fx, (i * h) / 5, 4, 28, 0xffffff, 0.72);
    c.add(ribbon);
    scene.tweens.add({
      targets: ribbon,
      y: h - 14,
      duration: 900 + i * 110,
      repeat: -1,
      ease: 'Linear',
      onRepeat: () => { ribbon.y = 8; }
    });
  }

  // Billowing mist clouds at waterfall base
  const mist1 = scene.add.ellipse(0, h, w * 1.75, 24, 0xeefcff, 0.65);
  const mist2 = scene.add.circle(-w * 0.45, h - 6, 15, 0xffffff, 0.52);
  const mist3 = scene.add.circle(w * 0.45, h - 6, 15, 0xffffff, 0.52);
  c.add([mist1, mist2, mist3]);
  scene.tweens.add({
    targets: [mist1, mist2, mist3],
    scaleX: 1.15,
    alpha: 0.45,
    duration: 1400,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut'
  });
  return c;
}

export function drawVillageChicken(scene, x, y, scale = 1) {
  const c = scene.add.container(x, y).setScale(scale);
  const g = scene.add.graphics();
  g.fillStyle(0x1f1106, 0.22);
  g.fillEllipse(0, 1, 22, 6);
  // Legs
  g.lineStyle(2, 0xd98a1e, 1);
  g.lineBetween(-3, -6, -3, 0);
  g.lineBetween(3, -6, 3, 0);
  // Plump cream body
  g.fillStyle(0xfff9e6, 1);
  g.fillEllipse(0, -11, 22, 16);
  g.fillEllipse(-8, -14, 10, 8);
  // Head
  g.fillCircle(9, -19, 6);
  // Red comb
  g.fillStyle(0xdc2626, 1);
  g.fillCircle(8, -25, 3);
  g.fillCircle(11, -24, 2.2);
  // Golden beak & eye
  g.fillStyle(0xf59e0b, 1);
  g.fillTriangle(14, -20, 20, -18, 14, -16);
  g.fillStyle(0x211209, 1);
  g.fillCircle(11, -20, 1.2);
  c.add(g);
  scene.tweens.add({
    targets: c,
    y: y - 4,
    rotation: 0.08,
    duration: 620,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut'
  });
  return c;
}

export function drawScarecrow(scene, x, y, scale = 1) {
  const c = scene.add.container(x, y).setScale(scale);
  const g = scene.add.graphics();
  g.fillStyle(0x6b4226, 1);
  g.fillRect(-4, -82, 8, 82);
  g.fillRect(-30, -60, 60, 7);
  // Golden straw shirt
  g.fillStyle(0xe5a824, 1);
  g.fillRoundedRect(-14, -64, 28, 30, 5);
  // Rope belt
  g.fillStyle(0x7c4a1d, 1);
  g.fillRect(-15, -42, 30, 4);
  // Burlap head
  g.fillStyle(0xf2d1a0, 1);
  g.fillCircle(0, -78, 11.5);
  g.fillStyle(0x2b170b, 1);
  g.fillCircle(-4, -80, 1.6);
  g.fillCircle(4, -80, 1.6);
  // Conical harvest hat
  g.fillStyle(0xb45309, 1);
  g.fillTriangle(-20, -84, 20, -84, 0, -104);
  g.fillStyle(0xf59e0b, 1);
  g.fillRect(-18, -86, 36, 3);
  c.add(g);
  scene.tweens.add({
    targets: c,
    rotation: 0.035,
    duration: 2100,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut'
  });
  return c;
}

export function drawWoodenFence(scene, x, y, posts = 4, scale = 1) {
  const g = scene.add.graphics().setScale(scale);
  g.setPosition(x, y);
  g.fillStyle(0x6b3e1b, 1);
  const span = (posts - 1) * 34;
  g.fillRect(-6, -30, span + 12, 6);
  g.fillRect(-6, -15, span + 12, 6);
  g.fillStyle(0x4d2c12, 1);
  for (let i = 0; i < posts; i++) {
    g.fillRect(i * 34 - 4, -40, 8, 40);
  }
  return g;
}

export function drawMarigoldArch(scene, x, y, scale = 1) {
  const c = scene.add.container(x, y).setScale(scale);
  const g = scene.add.graphics();
  // Twin sugarcane poles
  g.lineStyle(8, 0x4ca94f, 1);
  g.lineBetween(-74, 0, -70, -118);
  g.lineBetween(74, 0, 70, -118);
  // Curved marigold & mango leaf garland
  g.lineStyle(3, 0x2f8a48, 1);
  for (let i = -64; i <= 64; i += 16) {
    const droop = 18 * (1 - Math.pow(i / 64, 2));
    g.fillStyle(Math.abs(i) % 32 === 0 ? 0xffa621 : 0xffe04a, 1);
    g.fillCircle(i, -112 + droop, 6.2);
    g.fillStyle(0x3fb05d, 1);
    g.fillTriangle(i - 4, -118 + droop, i + 4, -118 + droop, i, -104 + droop);
  }
  c.add(g);
  return c;
}

export function drawBanyanTree(scene, x, y, scale = 1) {
  const c = scene.add.container(x, y).setScale(scale);
  const g = scene.add.graphics();
  g.fillStyle(0x4c321c, 1);
  g.fillRect(-18, -125, 36, 125);
  // Iconic hanging aerial roots
  g.lineStyle(3.5, 0x654321, 0.9);
  for (let r = -58; r <= 58; r += 26) {
    g.lineBetween(r, -108, r + (r > 0 ? 5 : -5), 0);
  }
  g.fillStyle(0x225a30, 1);
  g.fillCircle(0, -148, 76);
  g.fillCircle(-52, -128, 52);
  g.fillCircle(52, -126, 54);
  g.fillStyle(0x388e46, 0.65);
  g.fillCircle(-12, -162, 52);
  g.fillCircle(28, -148, 42);
  c.add(g);
  return c;
}

export function drawVillageHut(scene, x, y, scale = 1, lit = true) {
  const c = scene.add.container(x, y).setScale(scale);
  const g = scene.add.graphics();
  // Mud-plaster cream wall
  g.fillStyle(0xe8cfa0, 1);
  g.fillRoundedRect(-58, -58, 116, 58, 6);
  // Wooden base plinth
  g.fillStyle(0x7c4a21, 1);
  g.fillRect(-62, -10, 124, 10);
  // Traditional red-white temple stripes (Kaavi)
  g.fillStyle(0xb83c26, 0.9);
  for (let sx = -52; sx <= 44; sx += 18) {
    g.fillRect(sx, -24, 8, 14);
  }
  // Doorway
  g.fillStyle(0x4b2610, 1);
  g.fillRoundedRect(-14, -42, 28, 42, { tl: 6, tr: 6, bl: 0, br: 0 });
  // Glowing window
  g.fillStyle(lit ? 0xffcf5c : 0x5d432e, 1);
  g.fillRect(24, -40, 18, 16);
  g.lineStyle(2, 0x6b3a17, 1);
  g.strokeRect(24, -40, 18, 16);
  // Warm thatched golden-straw roof
  g.fillStyle(0xc5852c, 1);
  g.fillTriangle(-78, -52, 78, -52, 0, -104);
  g.fillStyle(0xe3a841, 0.95);
  g.fillTriangle(-68, -54, 68, -54, 0, -98);
  // Roof ridges
  g.lineStyle(2, 0x93591b, 0.55);
  for (let r = -45; r <= 45; r += 15) {
    g.lineBetween(0, -100, r * 1.4, -54);
  }
  // Mango-leaf & marigold toranam garland over doorway
  g.lineStyle(2, 0x2f8a48, 1);
  g.lineBetween(-22, -45, 22, -45);
  for (let mx = -18; mx <= 18; mx += 9) {
    g.fillStyle(mx % 18 === 0 ? 0xffa621 : 0x3eb05b, 1);
    g.fillCircle(mx, -42, 3.2);
  }
  c.add(g);
  return c;
}

export function drawWindmill(scene, x, y, scale = 1) {
  const c = scene.add.container(x, y).setScale(scale);
  const g = scene.add.graphics();
  // Stone-wood tower
  g.fillStyle(0x9a6332, 1);
  g.beginPath();
  g.moveTo(-26, 0);
  g.lineTo(-14, -140);
  g.lineTo(14, -140);
  g.lineTo(26, 0);
  g.closePath();
  g.fillPath();
  g.fillStyle(0xc78942, 0.55);
  g.fillRect(-10, -135, 8, 130);
  // Roof cap
  g.fillStyle(0x693818, 1);
  g.fillTriangle(-20, -138, 20, -138, 0, -162);
  // Door
  g.fillStyle(0x3f200d, 1);
  g.fillRoundedRect(-9, -28, 18, 28, { tl: 6, tr: 6, bl: 0, br: 0 });
  c.add(g);

  // Rotating sails
  const blades = scene.add.container(0, -124);
  const bg = scene.add.graphics();
  for (let i = 0; i < 4; i++) {
    bg.save();
    bg.fillStyle(0x5c3314, 1);
    const angle = (i * Math.PI) / 2;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    bg.lineStyle(4, 0x5c3314, 1);
    bg.lineBetween(0, 0, dx * 66, dy * 66);
    // Sail cloth
    const px = -dy * 16;
    const py = dx * 16;
    bg.fillStyle(0xf5e2b8, 0.92);
    bg.fillTriangle(
      dx * 16, dy * 16,
      dx * 62, dy * 62,
      dx * 62 + px, dy * 62 + py
    );
    bg.restore();
  }
  bg.fillStyle(0xf0b544, 1);
  bg.fillCircle(0, 0, 8);
  blades.add(bg);
  c.add(blades);

  scene.tweens.add({
    targets: blades,
    angle: 360,
    duration: 9500,
    repeat: -1,
    ease: 'Linear'
  });
  return c;
}

export function drawWaterWheel(scene, x, y, radius = 64, spinning = false) {
  const c = scene.add.container(x, y);
  // Wooden support frame
  const stand = scene.add.graphics();
  stand.fillStyle(0x5b3416, 1);
  stand.fillTriangle(-24, radius + 24, 24, radius + 24, 0, -6);
  stand.fillStyle(0x7d4920, 1);
  stand.fillRect(-radius - 8, radius + 16, (radius + 8) * 2, 12);
  c.add(stand);

  // Rotating wheel container
  const wheel = scene.add.container(0, 0);
  const wg = scene.add.graphics();
  wg.lineStyle(8, 0x8d5223, 1);
  wg.strokeCircle(0, 0, radius);
  wg.lineStyle(4, 0xd49a48, 0.75);
  wg.strokeCircle(0, 0, radius * 0.65);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    wg.lineStyle(5, 0x6b3b16, 1);
    wg.lineBetween(0, 0, Math.cos(a) * radius, Math.sin(a) * radius);
    // Bucket paddle
    const bx = Math.cos(a) * (radius + 4);
    const by = Math.sin(a) * (radius + 4);
    wg.fillStyle(spinning ? 0x45d6c5 : 0x5c361a, 1);
    wg.fillCircle(bx, by, 7);
  }
  wg.fillStyle(0xe8b54c, 1);
  wg.fillCircle(0, 0, 12);
  wg.fillStyle(0x4b2810, 1);
  wg.fillCircle(0, 0, 5);
  wheel.add(wg);
  c.add(wheel);

  let spinTween = null;
  const setSpinning = (active) => {
    if (active && !spinTween) {
      spinTween = scene.tweens.add({
        targets: wheel,
        angle: 360,
        duration: 4200,
        repeat: -1,
        ease: 'Linear'
      });
    }
  };
  if (spinning) setSpinning(true);

  return { container: c, wheel, setSpinning };
}

export function drawPalmTree(scene, x, y, height = 175, lean = 18) {
  const g = scene.add.graphics();
  const topX = x + lean;
  const topY = y - height;
  // Curved segmented trunk
  const steps = 10;
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;
    const x0 = x + lean * Math.pow(t0, 1.45);
    const y0 = y - height * t0;
    const x1 = x + lean * Math.pow(t1, 1.45);
    const y1 = y - height * t1;
    g.lineStyle(14 - t0 * 5, i % 2 === 0 ? 0x6b4322 : 0x7e4f28, 1);
    g.lineBetween(x0, y0, x1, y1);
  }
  // Coconuts cluster under crown
  g.fillStyle(0x523114, 1);
  g.fillCircle(topX - 6, topY + 7, 5);
  g.fillCircle(topX + 5, topY + 8, 5);
  g.fillCircle(topX, topY + 11, 4.5);

  // Gracefully arching tapered leaf fronds
  const fronds = [
    { dx: -68, dy: 24, ctrl: -34, cy: -22 },
    { dx: -52, dy: -22, ctrl: -28, cy: -38 },
    { dx: -16, dy: -38, ctrl: -6, cy: -42 },
    { dx: 30, dy: -32, ctrl: 18, cy: -40 },
    { dx: 64, dy: -6, ctrl: 38, cy: -32 },
    { dx: 70, dy: 30, ctrl: 36, cy: -10 }
  ];
  fronds.forEach((f, idx) => {
    g.fillStyle(idx % 2 === 0 ? 0x2a7d43 : 0x3b9e53, 0.96);
    g.beginPath();
    g.moveTo(topX, topY);
    g.lineTo(topX + f.ctrl - 5, topY + f.cy);
    g.lineTo(topX + f.dx, topY + f.dy);
    g.lineTo(topX + f.ctrl + 7, topY + f.cy + 13);
    g.closePath();
    g.fillPath();
    g.lineStyle(2, 0x7ee078, 0.65);
    g.lineBetween(topX, topY, topX + f.dx * 0.88, topY + f.dy * 0.88);
  });
  return g;
}

export function drawSugarcaneClump(scene, x, y, height = 150, count = 4, restored = true) {
  const g = scene.add.graphics();
  for (let i = 0; i < count; i++) {
    const ox = (i - (count - 1) / 2) * 14;
    const h = height * (0.82 + (i % 2) * 0.2);
    const stalkCol = restored ? (i % 2 === 0 ? 0x4ca94f : 0x76c959) : 0x6f6859;
    const nodeCol = restored ? 0x2c6e32 : 0x4a443b;
    g.lineStyle(7, stalkCol, 1);
    g.lineBetween(x + ox, y, x + ox + (i - 1.5) * 4, y - h);
    // Bamboo-like nodes
    for (let ny = 18; ny < h - 10; ny += 22) {
      g.fillStyle(nodeCol, 1);
      g.fillRect(x + ox - 4 + (i - 1.5) * (ny / h) * 4, y - ny, 8, 2.5);
    }
    // Arching leaves at top
    const tx = x + ox + (i - 1.5) * 4;
    const ty = y - h;
    g.lineStyle(4, restored ? 0x6ce06d : 0x7d7463, 0.9);
    g.lineBetween(tx, ty, tx - 26, ty - 14);
    g.lineBetween(tx, ty, tx + 28, ty - 10);
    g.lineBetween(tx, ty + 8, tx + 22, ty + 2);
  }
  return g;
}

export function drawTraditionalLamp(scene, x, y, lit = false) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  // Brass Kuthu Vilakku stand
  g.fillStyle(0xd99b26, 1);
  g.fillEllipse(0, 0, 22, 7);
  g.fillRect(-3.5, -36, 7, 36);
  g.fillEllipse(0, -36, 26, 9);
  g.fillStyle(0xffd76a, 1);
  g.fillEllipse(0, -37, 18, 5);
  c.add(g);

  const glow = scene.add.circle(0, -45, 22, 0xffb938, lit ? 0.34 : 0);
  glow.setBlendMode(Phaser.BlendModes.ADD);
  const flame = scene.add.ellipse(0, -45, 8, 14, 0xffe478, lit ? 1 : 0);
  c.add([glow, flame]);

  if (lit) {
    scene.tweens.add({
      targets: [flame, glow],
      scaleY: 1.2,
      alpha: { from: glow.alpha, to: glow.alpha * 1.25 },
      duration: 480 + Math.random() * 200,
      yoyo: true,
      repeat: -1
    });
  }

  return {
    container: c,
    lightUp() {
      flame.setAlpha(1);
      glow.setAlpha(0.36);
      scene.tweens.add({
        targets: flame,
        scaleY: 1.24,
        scaleX: 0.9,
        duration: 420,
        yoyo: true,
        repeat: -1
      });
      scene.tweens.add({
        targets: glow,
        scale: 1.3,
        alpha: 0.52,
        duration: 650,
        yoyo: true,
        repeat: -1
      });
    }
  };
}

export function buildParallaxBackground(scene, width, height, theme = 'golden') {
  const palettes = {
    golden: {
      skyTop: 0x3b8ec4,
      skyMid: 0xf4c266,
      skyLow: 0xffe5a0,
      sunColor: 0xfff3b8,
      sunX: 0.68,
      sunY: 0.28,
      sunR: 92,
      hillFar: 0x7b9870,
      hillMid: 0x5c8b4e,
      hillNear: 0x3f7036,
      temple: 0xc28a46,
      templeTrim: 0xffd166,
      cloud: 0xfff0cc
    },
    forest: {
      skyTop: 0x164a41,
      skyMid: 0x388565,
      skyLow: 0xaad991,
      sunColor: 0xeaffb0,
      sunX: 0.55,
      sunY: 0.22,
      sunR: 72,
      hillFar: 0x26634b,
      hillMid: 0x1f523d,
      hillNear: 0x173e2d,
      temple: 0x366953,
      templeTrim: 0x8be09f,
      cloud: 0xd4f0d8
    },
    temple: {
      skyTop: 0x2a1d3d,
      skyMid: 0x8e4b2b,
      skyLow: 0xefb45a,
      sunColor: 0xffe38f,
      sunX: 0.5,
      sunY: 0.34,
      sunR: 86,
      hillFar: 0x5d3927,
      hillMid: 0x4b2a1c,
      hillNear: 0x361e14,
      temple: 0xb97c36,
      templeTrim: 0xffd96a,
      cloud: 0xf5c989
    },
    river: {
      skyTop: 0x297fb8,
      skyMid: 0x73c9c9,
      skyLow: 0xfbe5a8,
      sunColor: 0xfff6c4,
      sunX: 0.72,
      sunY: 0.25,
      sunR: 78,
      hillFar: 0x4c918e,
      hillMid: 0x387872,
      hillNear: 0x2b6257,
      temple: 0x628c88,
      templeTrim: 0xbdf0e4,
      cloud: 0xe8fffb
    },
    sanctuary: {
      skyTop: 0x1f1938,
      skyMid: 0xb34c24,
      skyLow: 0xffc85c,
      sunColor: 0xfff0a3,
      sunX: 0.5,
      sunY: 0.34,
      sunR: 132,
      hillFar: 0x5c2f29,
      hillMid: 0x422024,
      hillNear: 0x2d141a,
      temple: 0xd6963a,
      templeTrim: 0xffe38a,
      cloud: 0xffb36b
    },
    monsoon: {
      skyTop: 0x141936,
      skyMid: 0x2d4870,
      skyLow: 0x7cb0b8,
      sunColor: 0xdcf4ff,
      sunX: 0.72,
      sunY: 0.24,
      sunR: 62,
      hillFar: 0x233852,
      hillMid: 0x1b3042,
      hillNear: 0x152534,
      temple: 0x496d8a,
      templeTrim: 0x8be9ff,
      cloud: 0xaad4eb
    },
    citadel: {
      skyTop: 0x243b70,
      skyMid: 0xd4854a,
      skyLow: 0xffe8a6,
      sunColor: 0xfff5c0,
      sunX: 0.52,
      sunY: 0.26,
      sunR: 108,
      hillFar: 0x6b5670,
      hillMid: 0x54455e,
      hillNear: 0x3b314a,
      temple: 0xdba140,
      templeTrim: 0xfff09e,
      cloud: 0xffe4bd
    }
  };
  const p = palettes[theme] || palettes.golden;

  // Sky Gradient (fixed to camera)
  const sky = scene.add.graphics().setScrollFactor(0).setDepth(-40);
  sky.fillGradientStyle(p.skyTop, p.skyTop, p.skyMid, p.skyMid, 1);
  sky.fillRect(0, 0, width, height * 0.56);
  sky.fillGradientStyle(p.skyMid, p.skyMid, p.skyLow, p.skyLow, 1);
  sky.fillRect(0, height * 0.55, width, height * 0.45);

  // Radiant sun & volumetric god-rays
  const sx = width * p.sunX;
  const sy = height * p.sunY;
  const sunHalo = scene.add.circle(sx, sy, p.sunR * 2.1, p.sunColor, 0.16)
    .setScrollFactor(0).setDepth(-38).setBlendMode(Phaser.BlendModes.ADD);
  const sunMid = scene.add.circle(sx, sy, p.sunR * 1.45, p.sunColor, 0.25)
    .setScrollFactor(0).setDepth(-38).setBlendMode(Phaser.BlendModes.ADD);
  scene.add.circle(sx, sy, p.sunR, p.sunColor, 0.92).setScrollFactor(0).setDepth(-37);

  scene.tweens.add({
    targets: [sunHalo, sunMid],
    scale: 1.09,
    alpha: { from: 0.18, to: 0.28 },
    duration: 3400,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut'
  });

  // Rotating golden sun god-rays (smooth atmospheric shimmer from harvest-festival!)
  const rayWrap = scene.add.container(sx, sy).setScrollFactor(0).setDepth(-36);
  const rays = scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
  for (let i = 0; i < 10; i++) {
    const a0 = (i * Math.PI * 2) / 10 - 0.085;
    const a1 = (i * Math.PI * 2) / 10 + 0.085;
    rays.fillStyle(p.sunColor, i % 2 === 0 ? 0.075 : 0.04);
    rays.fillTriangle(0, 0, Math.cos(a0) * 900, Math.sin(a0) * 900, Math.cos(a1) * 900, Math.sin(a1) * 900);
  }
  rayWrap.add(rays);
  scene.tweens.add({
    targets: rayWrap,
    angle: 360,
    duration: 95000,
    repeat: -1,
    ease: 'Linear'
  });

  // Painted drifting clouds (alive gently gliding across the sky!)
  const clouds = scene.add.container(0, 0).setScrollFactor(0.06).setDepth(-35);
  const cg = scene.add.graphics();
  for (let i = 0; i < 14; i++) {
    const cx = i * 220 + (i % 3) * 40;
    const cy = 86 + (i % 4) * 44;
    cg.fillStyle(p.cloud, 0.42);
    cg.fillEllipse(cx, cy, 134, 34);
    cg.fillEllipse(cx - 42, cy + 8, 86, 26);
    cg.fillEllipse(cx + 46, cy + 6, 92, 24);
  }
  clouds.add(cg);
  scene.tweens.add({
    targets: clouds,
    x: -140,
    duration: 28000,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut'
  });

  // Living soaring flock of distant birds gliding over the sunrise!
  const birds = scene.add.container(-90, height * 0.22).setScrollFactor(0.08).setDepth(-34);
  const birdDefs = [
    { x: 0, y: 0 }, { x: -18, y: 12 }, { x: -34, y: 22 },
    { x: 18, y: 11 }, { x: 34, y: 20 }
  ];
  birdDefs.forEach((bd, idx) => {
    const b = scene.add.graphics({ x: bd.x, y: bd.y });
    b.lineStyle(2.2, 0x3b2210, 0.65);
    b.beginPath();
    b.moveTo(-7, 2);
    b.lineTo(0, -3);
    b.lineTo(7, 2);
    b.strokePath();
    birds.add(b);
    scene.tweens.add({
      targets: b,
      scaleY: -0.65,
      duration: 460 + idx * 45,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut'
    });
  });
  scene.tweens.add({
    targets: birds,
    x: width + 180,
    y: height * 0.16,
    duration: 22000,
    repeat: -1,
    ease: 'Linear'
  });

  // Floating sky islands (organic rugged rock underside + lush grass cap + mini trees!)
  const islands = scene.add.graphics().setScrollFactor(0.14).setDepth(-32);
  const islandSpecs = [
    { x: 250, y: 185, w: 102 },
    { x: 960, y: 155, w: 132 },
    { x: 1380, y: 195, w: 88 },
    { x: 1840, y: 162, w: 118 }
  ];
  islandSpecs.forEach((isl, idx) => {
    const hw = isl.w * 0.5;
    // Layered faceted cliff rock underside
    islands.fillStyle(p.hillFar, 0.78);
    islands.beginPath();
    islands.moveTo(isl.x - hw, isl.y);
    islands.lineTo(isl.x - hw * 0.68, isl.y + isl.w * 0.28);
    islands.lineTo(isl.x - hw * 0.24, isl.y + isl.w * 0.42);
    islands.lineTo(isl.x + hw * 0.08, isl.y + isl.w * 0.52);
    islands.lineTo(isl.x + hw * 0.44, isl.y + isl.w * 0.30);
    islands.lineTo(isl.x + hw * 0.82, isl.y + isl.w * 0.16);
    islands.lineTo(isl.x + hw, isl.y);
    islands.closePath();
    islands.fillPath();
    // Subtle sunlit cliff edge highlight
    islands.fillStyle(p.templeTrim, 0.2);
    islands.fillTriangle(isl.x + hw * 0.12, isl.y + 4, isl.x + hw * 0.85, isl.y + 4, isl.x + hw * 0.28, isl.y + isl.w * 0.36);
    // Lush grass cap
    islands.fillStyle(p.hillMid, 0.92);
    islands.fillEllipse(isl.x, isl.y, isl.w + 8, 22);
    islands.fillStyle(p.hillNear, 0.75);
    islands.fillEllipse(isl.x - hw * 0.3, isl.y - 12, 24, 18);
    islands.fillEllipse(isl.x + hw * 0.25, isl.y - 10, 18, 14);
    // Hanging vines
    islands.lineStyle(2, p.hillNear, 0.6);
    islands.lineBetween(isl.x - hw * 0.55, isl.y + 8, isl.x - hw * 0.58, isl.y + 42);
    islands.lineBetween(isl.x + hw * 0.5, isl.y + 8, isl.x + hw * 0.48, isl.y + 38);
    // Delicate shimmering waterfall
    if (idx % 2 === 1 && (theme === 'golden' || theme === 'river' || theme === 'sanctuary')) {
      islands.fillStyle(0x98fff0, 0.42);
      islands.fillRect(isl.x - 4, isl.y + 10, 7, 155);
      islands.fillStyle(0xffffff, 0.35);
      islands.fillRect(isl.x - 2, isl.y + 10, 2, 155);
    }
  });

  // Distant Dravidian Temple Gopuram Silhouettes
  const templeLayer = scene.add.graphics().setScrollFactor(0.18).setDepth(-30);
  drawGopuram(templeLayer, 740, height - 125, 118, 255, p.temple, p.templeTrim, 0.85);
  drawGopuram(templeLayer, 1460, height - 135, 92, 195, p.temple, p.templeTrim, 0.72);
  if (theme === 'sanctuary') {
    drawGopuram(templeLayer, width * 0.5, height - 120, 170, 320, p.temple, p.templeTrim, 0.9);
  }

  // Far cascading hills
  const farHills = scene.add.graphics().setScrollFactor(0.22).setDepth(-28);
  farHills.fillStyle(p.hillFar, 0.88);
  farHills.beginPath();
  farHills.moveTo(-100, height);
  for (let x = -100; x <= width * 3; x += 120) {
    farHills.lineTo(x, height - 210 - Math.sin(x * 0.004) * 58 - Math.cos(x * 0.009) * 28);
  }
  farHills.lineTo(width * 3, height);
  farHills.closePath();
  farHills.fillPath();

  // Mid hills
  const midHills = scene.add.graphics().setScrollFactor(0.38).setDepth(-24);
  midHills.fillStyle(p.hillMid, 0.92);
  midHills.beginPath();
  midHills.moveTo(-100, height);
  for (let x = -100; x <= width * 3; x += 100) {
    midHills.lineTo(x, height - 150 - Math.sin(x * 0.006 + 1.2) * 42 - Math.cos(x * 0.011) * 18);
  }
  midHills.lineTo(width * 3, height);
  midHills.closePath();
  midHills.fillPath();

  // Near horizon ridge
  const nearHills = scene.add.graphics().setScrollFactor(0.54).setDepth(-20);
  nearHills.fillStyle(p.hillNear, 0.92);
  nearHills.beginPath();
  nearHills.moveTo(-100, height);
  for (let x = -100; x <= width * 3; x += 90) {
    nearHills.lineTo(x, height - 102 - Math.sin(x * 0.008 + 2.4) * 24);
  }
  nearHills.lineTo(width * 3, height);
  nearHills.closePath();
  nearHills.fillPath();
}
