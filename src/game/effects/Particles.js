import { gameState } from '../state/GameState.js';
import { ZONE_META } from '../constants.js';

export class Particles {
  static createAmbientLayer(scene, worldWidth, worldHeight, theme = 'golden') {
    const colorSets = {
      golden: [0xffe07d, 0xffc145, 0xffffff, 0x8ef2a8],
      forest: [0x8affb2, 0xffe680, 0x5ce0c4],
      temple: [0xffd86b, 0xffa838, 0xfff3c4],
      river: [0x74f2de, 0xfff1a8, 0xffffff],
      sanctuary: [0xffc75f, 0xff8533, 0xffeeb0]
    };
    const palette = colorSets[theme] || colorSets.golden;
    const count = Math.min(54, Math.max(24, Math.floor(worldWidth / 85)));
    const motes = [];

    for (let i = 0; i < count; i++) {
      const r = Phaser.Math.FloatBetween(1.8, 4.2);
      const col = palette[i % palette.length];
      const dot = scene.add.circle(
        Phaser.Math.Between(0, worldWidth),
        Phaser.Math.Between(70, worldHeight - 90),
        r,
        col,
        Phaser.Math.FloatBetween(0.35, 0.85)
      );
      dot.setDepth(theme === 'forest' ? 18 : 14);
      dot.setBlendMode(Phaser.BlendModes.ADD);
      motes.push({
        sprite: dot,
        baseY: dot.y,
        speedX: Phaser.Math.FloatBetween(8, 26) * (Math.random() > 0.35 ? 1 : -1),
        amp: Phaser.Math.FloatBetween(12, 34),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        freq: Phaser.Math.FloatBetween(0.7, 1.8)
      });
    }

    // Add gentle painted butterflies for warm zones
    const butterflies = [];
    if (theme === 'golden' || theme === 'river' || theme === 'forest') {
      const bCount = Math.min(10, Math.floor(worldWidth / 340));
      for (let i = 0; i < bCount; i++) {
        const g = scene.add.container(
          Phaser.Math.Between(160, worldWidth - 160),
          Phaser.Math.Between(180, worldHeight - 190)
        );
        const col = [0xffb732, 0x62f2a0, 0x65e4ff, 0xff806b][i % 4];
        const left = scene.add.ellipse(-4, 0, 8, 6, col, 0.9);
        const right = scene.add.ellipse(4, 0, 8, 6, col, 0.9);
        g.add([left, right]);
        g.setDepth(16);
        butterflies.push({
          g, left, right,
          baseX: g.x, baseY: g.y,
          phase: Math.random() * 6.28,
          spd: Phaser.Math.FloatBetween(1.4, 2.5)
        });
      }
    }

    return {
      update(timeSec, dt) {
        for (const m of motes) {
          m.sprite.x += m.speedX * dt;
          if (m.sprite.x < -10) m.sprite.x = worldWidth + 10;
          if (m.sprite.x > worldWidth + 10) m.sprite.x = -10;
          m.sprite.y = m.baseY + Math.sin(timeSec * m.freq + m.phase) * m.amp;
          m.sprite.alpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(timeSec * 2 + m.phase));
        }
        for (const b of butterflies) {
          b.g.x = b.baseX + Math.sin(timeSec * 0.55 + b.phase) * 75;
          b.g.y = b.baseY + Math.cos(timeSec * 0.9 + b.phase) * 32;
          const flap = Math.abs(Math.sin(timeSec * 12 + b.phase));
          b.left.scaleX = 0.25 + 0.85 * flap;
          b.right.scaleX = 0.25 + 0.85 * flap;
        }
      }
    };
  }

  static burst(scene, x, y, color = 0x56f59a, count = 14, speed = 150) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.25, 0.25);
      const spd = Phaser.Math.FloatBetween(speed * 0.4, speed);
      const p = scene.add.circle(x, y, Phaser.Math.FloatBetween(2.5, 6), color, 0.95);
      p.setDepth(24);
      p.setBlendMode(Phaser.BlendModes.ADD);
      scene.tweens.add({
        targets: p,
        x: x + Math.cos(ang) * spd * 0.65,
        y: y + Math.sin(ang) * spd * 0.65 - 18,
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(360, 680),
        ease: 'Cubic.Out',
        onComplete: () => p.destroy()
      });
    }
  }

  static floatingText(scene, x, y, text, color = '#ffe58a', size = 18) {
    const label = scene.add.text(x, y, text, {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: `${size}px`,
      fontStyle: 'bold',
      color,
      stroke: '#241206',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(32);

    scene.tweens.add({
      targets: label,
      y: y - 54,
      alpha: 0,
      duration: 1200,
      ease: 'Quad.Out',
      onComplete: () => label.destroy()
    });
  }

  static pulseRing(scene, x, y, maxRadius = 155, color = 0x4ef093, lineWidth = 6) {
    const ring = scene.add.circle(x, y, 16, color, 0.18).setDepth(23);
    ring.setStrokeStyle(lineWidth, color, 0.95);
    ring.setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
      targets: ring,
      scale: maxRadius / 16,
      alpha: 0,
      duration: 540,
      ease: 'Cubic.Out',
      onComplete: () => ring.destroy()
    });
    const inner = scene.add.circle(x, y, 10, 0xfff5c0, 0.45).setDepth(23);
    inner.setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
      targets: inner,
      scale: (maxRadius * 0.72) / 10,
      alpha: 0,
      duration: 420,
      ease: 'Quad.Out',
      onComplete: () => inner.destroy()
    });
  }
}

export function showZoneBanner(zoneId) {
  const meta = ZONE_META[zoneId];
  if (!meta) return;
  const el = document.getElementById('zone-banner');
  const sub = document.getElementById('zone-banner-sub');
  const title = document.getElementById('zone-banner-title');
  if (!el || !sub || !title) return;
  sub.textContent = meta.roman;
  title.textContent = meta.name;
  el.classList.remove('hidden');
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  clearTimeout(window.__zoneBannerTimer);
  window.__zoneBannerTimer = setTimeout(() => el.classList.add('hidden'), 3050);
  gameState.emit('update');
}
