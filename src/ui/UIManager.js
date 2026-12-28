import gsap from 'gsap';
import { gameState } from '../game/state/GameState.js';
import { SaveSystem } from '../game/systems/SaveSystem.js';
import { audio } from '../game/systems/AudioSystem.js';
import { drawAruPortrait } from '../game/effects/PortraitPainter.js';
import {
  ZONE_ORDER,
  ZONE_META,
  ACHIEVEMENTS,
  STORY_SLIDES,
  CITY_BUILDINGS
} from '../game/constants.js';

export class UIManager {
  constructor(game) {
    this.game = game;
    this.storyIndex = 0;
    this.dialogueLines = [];
    this.dialogueIdx = 0;
    this.activeKolamAltar = null;
    this.kolamPoints = [];
    this.kolamStep = 1;
    this.pongalRAF = null;
    this.pongalProgress = 0;
    this.pongalPos = 0;
    this.pongalDir = 1;
    this.portraitDrawn = false;

    this.bindEvents();
    this.bindTouchControls();
    this.syncSettingsToInputs();
    this.refreshContinueButton();

    gameState.subscribe((state, event, detail) => {
      if (event === 'toast' && detail) this.showToast(detail.text, detail.type);
      if (event === 'settings') {
        audio.applyVolumes();
        this.applyTouchVisibility();
      }
      this.updateHUD();
    });

    // Auto-show touch controls on coarse pointer devices
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      gameState.updateSettings({ showTouchControls: true });
    }
    this.applyTouchVisibility();
  }

  $(id) { return document.getElementById(id); }

  showOnlyOverlay(id) {
    [
      'main-menu', 'story-overlay', 'pause-modal', 'inventory-modal',
      'map-modal', 'settings-modal', 'info-modal', 'kolam-modal',
      'pongal-modal', 'victory-overlay', 'defeat-overlay'
    ].forEach((name) => {
      const el = this.$(name);
      if (el) el.classList.toggle('hidden', name !== id);
    });
    if (id && id !== 'main-menu') {
      const panel = this.$(id)?.querySelector('.parchment-modal, .story-card, .victory-card');
      if (panel) {
        gsap.fromTo(panel, { y: 24, scale: 0.94, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.34, ease: 'back.out(1.6)' });
      }
    }
    const scene = window.activeGameScene;
    if (scene) {
      scene.modalOpen = Boolean(id && id !== 'main-menu' && id !== 'victory-overlay');
    }
  }

  hideAllModals() {
    this.showOnlyOverlay(null);
    this.stopPongalLoop();
    const scene = window.activeGameScene;
    if (scene) scene.modalOpen = false;
  }

  showMenu() {
    this.$('hud').classList.add('hidden');
    this.$('boss-hud').classList.add('hidden');
    this.$('city-ui')?.classList.add('hidden');
    this.$('world-prompt').classList.add('hidden');
    this.$('dialogue-box').classList.add('hidden');
    this.$('touch-controls').classList.add('hidden');
    this.refreshContinueButton();
    this.showOnlyOverlay('main-menu');
    gsap.fromTo('.menu-brand, .menu-actions', { x: -22, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55, stagger: 0.1, ease: 'power3.out' });
  }

  openCityBuilder() {
    audio.init();
    audio.playClick();
    this.hideAllModals();
    this.$('hud').classList.add('hidden');
    this.$('boss-hud').classList.add('hidden');
    this.$('touch-controls').classList.add('hidden');
    this.game.scene.stop('MenuScene');
    this.game.scene.stop('GameScene');
    this.game.scene.stop('BossScene');
    this.game.scene.stop('VictoryScene');
    if (gameState.state.crystals < 12 && !gameState.state.started) {
      gameState.state.crystals = 18;
    }
    this.game.scene.start('CityBuilderScene');
  }

  showCityBuilder() {
    this.hideAllModals();
    this.$('hud').classList.add('hidden');
    this.$('boss-hud').classList.add('hidden');
    this.$('city-ui')?.classList.remove('hidden');
    this.refreshCityUI();
    gsap.fromTo('.city-dock', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.4)' });
  }

  refreshCityUI() {
    const cityScene = window.activeCityScene;
    const stats = cityScene?.getCityStats ? cityScene.getCityStats() : { prosperity: 0, count: 0, rank: 'Harvest Hamlet' };
    if (this.$('city-rank')) this.$('city-rank').textContent = stats.rank;
    if (this.$('city-crystals')) this.$('city-crystals').textContent = gameState.state.crystals;
    if (this.$('city-prosperity')) this.$('city-prosperity').textContent = stats.prosperity;
    if (this.$('city-count')) this.$('city-count').textContent = stats.count;

    const dock = this.$('city-dock');
    if (!dock) return;
    const selected = cityScene?.selectedBuildingId || 'hut';
    dock.innerHTML = CITY_BUILDINGS.map((b) => {
      const unlocked = b.unlock(gameState.state);
      return `<button class="city-card ${unlocked ? '' : 'locked'} ${b.id === selected && unlocked ? 'selected' : ''}" data-bid="${b.id}" type="button" title="${b.desc}">
        <span class="c-icon">${unlocked ? b.icon : '🔒'}</span>
        <strong>${b.name}</strong>
        <small>${unlocked ? `◆ ${b.cost} · +${b.prosperity}` : 'Relic Needed'}</small>
      </button>`;
    }).join('');
    dock.querySelectorAll('.city-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bid = btn.dataset.bid;
        const meta = CITY_BUILDINGS.find((x) => x.id === bid);
        if (!meta?.unlock(gameState.state)) {
          gameState.notify(`Gather its matching offering/relic in the adventure to unlock ${meta?.name}!`, 'sun');
          return;
        }
        if (window.activeCityScene) window.activeCityScene.selectedBuildingId = bid;
        audio.playClick();
        this.refreshCityUI();
      });
    });
  }

  showHUD(zoneId) {
    this.hideAllModals();
    this.$('hud').classList.remove('hidden');
    this.$('boss-hud').classList.toggle('hidden', zoneId !== 'sun_sanctuary');
    if (!this.portraitDrawn) {
      drawAruPortrait(this.$('aru-portrait'));
      this.portraitDrawn = true;
    }
    this.applyTouchVisibility();
    this.updateHUD();
  }

  setBossHUDVisible(visible) {
    this.$('boss-hud').classList.toggle('hidden', !visible);
  }

  setPrompt(text) {
    const el = this.$('world-prompt');
    if (!el) return;
    if (!text || !this.$('dialogue-box').classList.contains('hidden')) {
      el.classList.add('hidden');
      return;
    }
    el.textContent = text;
    el.classList.remove('hidden');
  }

  showToast(text, type = 'emerald') {
    const wrap = this.$('toast-container');
    if (!wrap) return;
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.textContent = text;
    wrap.appendChild(t);
    setTimeout(() => {
      t.style.opacity = '0';
      t.style.transform = 'translateX(20px)';
      t.style.transition = 'all 0.25s ease';
      setTimeout(() => t.remove(), 260);
    }, 3400);
  }

  refreshContinueButton() {
    const btn = this.$('btn-continue');
    const meta = this.$('continue-meta');
    if (!btn) return;
    const saved = SaveSystem.load();
    if (saved && saved.started) {
      btn.classList.remove('hidden');
      const zName = ZONE_META[saved.currentZone]?.shortName || 'Paddy Fields';
      const ago = SaveSystem.formatRelativeTime(saved.savedAt);
      const restored = Math.min(100, Math.round(((Object.keys(saved.restoredIds || {}).length + Object.values(saved.solvedPuzzles || {}).filter(Boolean).length * 2) / 34) * 100));
      meta.textContent = `${zName} · ◆ ${saved.crystals || 0} · ${restored}%${ago ? ` · ${ago}` : ''}`;
    } else {
      btn.classList.add('hidden');
    }
  }

  updateHUD() {
    const s = gameState.state;
    const zMeta = ZONE_META[s.currentZone] || ZONE_META.golden_fields;
    if (this.$('hud-zone-name')) this.$('hud-zone-name').textContent = zMeta.shortName;

    // Hearts (diff-checked to avoid redundant DOM rebuilds during energy regen ticks!)
    const heartsKey = `${s.hp}/${s.maxHp}`;
    if (this._lastHeartsKey !== heartsKey) {
      this._lastHeartsKey = heartsKey;
      const heartsEl = this.$('hud-hearts');
      if (heartsEl) {
        let html = '';
        for (let i = 0; i < s.maxHp; i++) {
          html += `<span class="${i < s.hp ? 'heart-full' : 'heart-empty'}">♥</span>`;
        }
        heartsEl.innerHTML = html;
      }
    }

    // Energy + delayed trailing ghost bar (from harvest-festival!)
    const pct = Math.max(0, Math.min(100, (s.energy / s.maxEnergy) * 100));
    if (this.$('hud-energy-fill')) this.$('hud-energy-fill').style.width = `${pct}%`;
    if (this.$('hud-energy-ghost')) this.$('hud-energy-ghost').style.width = `${pct}%`;
    if (this.$('hud-energy-text')) this.$('hud-energy-text').textContent = Math.round(s.energy);

    // Low-HP crimson edge vignette pulse
    const lowHpEl = this.$('low-hp-vignette');
    if (lowHpEl) {
      const playing = !this.$('hud').classList.contains('hidden');
      lowHpEl.classList.toggle('hidden', !(playing && s.hp > 0 && s.hp <= 2));
    }

    // Counters with subtle pop micro-animation when crystals increase
    const cryEl = this.$('hud-crystals');
    if (cryEl && cryEl.textContent !== String(s.crystals)) {
      cryEl.textContent = s.crystals;
      gsap.fromTo(cryEl.parentElement, { scale: 1.24 }, { scale: 1, duration: 0.28, ease: 'back.out(2)' });
    }
    if (this.$('hud-restored')) this.$('hud-restored').textContent = `${gameState.getRestorationPercent()}%`;
    this.$('hud-ing-rice')?.classList.toggle('collected', Boolean(s.ingredients.rice));
    this.$('hud-ing-milk')?.classList.toggle('collected', Boolean(s.ingredients.milk));
    this.$('hud-ing-cane')?.classList.toggle('collected', Boolean(s.ingredients.sugarcane));

    // Objective
    if (this.$('hud-quest-text')) this.$('hud-quest-text').textContent = gameState.getActiveObjectiveText();

    // Abilities & cooldowns
    const sunLocked = !s.abilities.sunburst;
    this.$('slot-sunburst')?.classList.toggle('locked', sunLocked);
    this.$('lock-sunburst')?.classList.toggle('hidden', !sunLocked);
    ['pulse', 'growth', 'sunburst'].forEach((ab) => {
      const cdEl = this.$(`cd-${ab}`);
      if (!cdEl) return;
      const val = s.cooldowns[ab] || 0;
      if (val > 0.05) {
        cdEl.classList.add('active');
        cdEl.textContent = val.toFixed(1);
      } else {
        cdEl.classList.remove('active');
        cdEl.textContent = '';
      }
    });

    // Mute icon
    if (this.$('btn-hud-mute')) {
      this.$('btn-hud-mute').textContent = gameState.settings.muted ? '🔇' : '🔊';
    }
  }

  applyTouchVisibility() {
    const hudVisible = !this.$('hud').classList.contains('hidden');
    this.$('touch-controls')?.classList.toggle('hidden', !(hudVisible && gameState.settings.showTouchControls));
  }

  syncSettingsToInputs() {
    const st = gameState.settings;
    if (this.$('opt-music')) this.$('opt-music').value = st.musicVolume;
    if (this.$('opt-sfx')) this.$('opt-sfx').value = st.sfxVolume;
    if (this.$('opt-mute')) this.$('opt-mute').checked = st.muted;
    if (this.$('opt-touch')) this.$('opt-touch').checked = st.showTouchControls;
  }

  // ==================== STORY INTRO ====================
  startStory() {
    audio.init();
    audio.playClick();
    this.storyIndex = 0;
    this.showOnlyOverlay('story-overlay');
    this.renderStorySlide();
  }

  renderStorySlide() {
    const slide = STORY_SLIDES[this.storyIndex];
    const dots = this.$('story-dots');
    dots.innerHTML = STORY_SLIDES.map((_, i) => `<span class="story-dot ${i === this.storyIndex ? 'active' : ''}"></span>`).join('');
    this.$('story-chapter').textContent = slide.chapter;
    this.$('story-heading').textContent = slide.heading;
    this.$('story-body').textContent = slide.body;
    this.$('btn-story-next').textContent = this.storyIndex === STORY_SLIDES.length - 1 ? 'Begin Journey →' : 'Next →';

    const vis = this.$('story-visual');
    vis.style.background = `linear-gradient(180deg, ${slide.palette[0]} 0%, ${slide.palette[1]} 55%, ${slide.palette[2]} 100%)`;
    vis.innerHTML = this.getStorySVG(slide.motif);
  }

  getStorySVG(motif) {
    if (motif === 'sun_village') {
      return `<svg viewBox="0 0 600 180" width="100%" height="100%">
        <circle cx="300" cy="74" r="46" fill="#fff4b8" opacity="0.95"/>
        <circle cx="300" cy="74" r="68" fill="#ffd96a" opacity="0.28"/>
        <path d="M0 140 Q150 108 300 132 T600 128 L600 180 L0 180 Z" fill="#5e8c3d"/>
        <polygon points="270,132 330,132 315,76 285,76" fill="#b8762c"/>
        <polygon points="282,76 318,76 300,52" fill="#ffe17d"/>
        <rect x="130" y="108" width="58" height="32" rx="4" fill="#ecd29e"/>
        <polygon points="118,110 200,110 159,82" fill="#c78328"/>
        <rect x="420" y="108" width="58" height="32" rx="4" fill="#ecd29e"/>
        <polygon points="408,110 490,110 449,82" fill="#c78328"/>
      </svg>`;
    }
    if (motif === 'wither_shadow') {
      return `<svg viewBox="0 0 600 180" width="100%" height="100%">
        <circle cx="300" cy="76" r="40" fill="#634078" opacity="0.8"/>
        <path d="M270 76 L300 28 L330 76 L300 126 Z" fill="#2c1738" stroke="#ff9642" stroke-width="3"/>
        <path d="M120 180 Q210 90 290 120 T490 95 L600 180 Z" fill="#180e22"/>
      </svg>`;
    }
    if (motif === 'aru_pulse') {
      return `<svg viewBox="0 0 600 180" width="100%" height="100%">
        <circle cx="300" cy="94" r="64" fill="none" stroke="#6affad" stroke-width="4" opacity="0.7"/>
        <circle cx="300" cy="94" r="42" fill="#46e088" opacity="0.32"/>
        <circle cx="300" cy="76" r="14" fill="#d99262"/>
        <circle cx="300" cy="72" r="13" fill="#241610"/>
        <rect x="288" y="90" width="24" height="36" rx="8" fill="#fff2d6"/>
        <path d="M294 94 Q250 100 232 118" stroke="#c83928" stroke-width="7" fill="none" stroke-linecap="round"/>
        <circle cx="332" cy="90" r="7" fill="#a8ffc9"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 600 180" width="100%" height="100%">
      <circle cx="300" cy="68" r="50" fill="#ffe694" opacity="0.9"/>
      <path d="M0 145 Q180 112 300 126 T600 135 L600 180 L0 180 Z" fill="#2f704e"/>
      <polygon points="278,128 322,128 312,68 288,68" fill="#d99b38"/>
      <ellipse cx="300" cy="148" rx="90" ry="12" fill="#3cc8b4" opacity="0.75"/>
    </svg>`;
  }

  launchNewGame() {
    gameState.resetNewGame();
    this.game.scene.stop('MenuScene');
    this.game.scene.stop('VictoryScene');
    this.game.scene.stop('BossScene');
    this.game.scene.start('GameScene', { zoneId: 'golden_fields', spawn: { x: 150, y: 500 } });
  }

  continueGame() {
    audio.init();
    audio.playClick();
    if (!gameState.loadFromSave()) {
      this.launchNewGame();
      return;
    }
    this.game.scene.stop('MenuScene');
    this.game.scene.stop('VictoryScene');
    const z = gameState.state.currentZone || 'golden_fields';
    if (z === 'sun_sanctuary') {
      this.game.scene.start('BossScene');
    } else {
      this.game.scene.start('GameScene', { zoneId: z });
    }
  }

  // ==================== DIALOGUE ====================
  openDialogue(npc) {
    this.dialogueLines = npc.dialogue || ['Restore the harvest, Aru!'];
    this.dialogueIdx = 0;
    this.$('dialogue-speaker').textContent = npc.name;
    this.$('dialogue-role').textContent = npc.role || '';
    this.$('dialogue-avatar').textContent = npc.kind === 'velli' ? '🐄' : npc.kind === 'elder' ? '🧓' : '🧑‍🌾';
    this.$('dialogue-text').textContent = this.dialogueLines[0];
    this.$('dialogue-box').classList.remove('hidden');
    this.setPrompt('');
    if (window.activeGameScene) window.activeGameScene.pausedForModal = true;
    audio.playClick();
  }

  advanceDialogue() {
    this.dialogueIdx += 1;
    if (this.dialogueIdx >= this.dialogueLines.length) {
      this.$('dialogue-box').classList.add('hidden');
      if (window.activeGameScene) window.activeGameScene.pausedForModal = false;
    } else {
      this.$('dialogue-text').textContent = this.dialogueLines[this.dialogueIdx];
      audio.playClick();
    }
  }

  // ==================== LIVING KOLAM PUZZLE ====================
  openKolam(altar) {
    this.activeKolamAltar = altar;
    this.kolamStep = 1;
    const count = altar.count || 7;
    this.$('kolam-title').textContent = altar.title || 'Living Kolam Puzzle';
    this.$('kolam-total').textContent = count;
    this.$('kolam-status').textContent = 'Next point: 1';
    this.showOnlyOverlay('kolam-modal');

    // Arrange glowing dots in a sacred geometric pulli-kolam mandala star
    this.kolamPoints = [];
    const cx = 210;
    const cy = 160;
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI * 2) / count;
      const r = i % 2 === 0 ? 112 : 66;
      this.kolamPoints.push({
        num: i + 1,
        x: i === count - 1 && count === 7 ? cx : cx + Math.cos(ang) * r,
        y: i === count - 1 && count === 7 ? cy : cy + Math.sin(ang) * r,
        done: false
      });
    }
    this.drawKolam();
  }

  drawKolam() {
    const canvas = this.$('kolam-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle sacred guide mandala ring
    ctx.strokeStyle = 'rgba(255, 224, 150, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(210, 160, 114, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(210, 160, 66, 0, Math.PI * 2);
    ctx.stroke();

    // Draw rice-flour connections between solved points
    ctx.strokeStyle = '#fff8e2';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#7effb5';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    let started = false;
    for (let n = 1; n <= this.kolamPoints.length; n++) {
      const pt = this.kolamPoints.find((p) => p.num === n);
      if (pt && pt.done) {
        if (!started) { ctx.moveTo(pt.x, pt.y); started = true; }
        else ctx.lineTo(pt.x, pt.y);
      }
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Draw glowing dot nodes
    for (const pt of this.kolamPoints) {
      const isNext = pt.num === this.kolamStep;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isNext ? 21 : 17, 0, Math.PI * 2);
      ctx.fillStyle = pt.done ? '#3ad67c' : (isNext ? '#ffd96a' : '#4a2b14');
      ctx.fill();
      ctx.lineWidth = isNext ? 3.5 : 2;
      ctx.strokeStyle = pt.done ? '#d9ffe6' : (isNext ? '#fff9d6' : '#c99342');
      ctx.stroke();

      ctx.fillStyle = pt.done || isNext ? '#221208' : '#ffe8b0';
      ctx.font = 'bold 14px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(pt.num), pt.x, pt.y);
    }
  }

  handleKolamClick(ev) {
    const canvas = this.$('kolam-canvas');
    const rect = canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((ev.clientY - rect.top) / rect.height) * canvas.height;
    const target = this.kolamPoints.find((p) => p.num === this.kolamStep);
    if (!target) return;
    if (Math.hypot(x - target.x, y - target.y) < 30) {
      target.done = true;
      audio.playCrystal();
      this.kolamStep += 1;
      this.drawKolam();
      if (this.kolamStep > this.kolamPoints.length) {
        this.$('kolam-status').textContent = '✦ Kolam Complete!';
        setTimeout(() => {
          const altar = this.activeKolamAltar;
          this.hideAllModals();
          if (altar && window.activeGameScene?.onKolamSolved) {
            window.activeGameScene.onKolamSolved(altar);
          }
        }, 550);
      } else {
        this.$('kolam-status').textContent = `Next point: ${this.kolamStep}`;
      }
    } else {
      audio.playEnemyHit();
      this.$('kolam-status').textContent = `Tap dot ${this.kolamStep} next!`;
    }
  }

  // ==================== PONGAL COOKING MINIGAME ====================
  openPongalCooking() {
    this.pongalProgress = 0;
    this.pongalPos = 10;
    this.pongalDir = 1;
    this.$('pongal-progress-fill').style.width = '0%';
    this.$('pongal-progress-pct').textContent = '0%';
    this.$('pongal-status').textContent = 'Hit the green zone to simmer the Pongal!';
    this.$('pot-foam').style.height = '12px';
    this.showOnlyOverlay('pongal-modal');

    const tick = () => {
      this.pongalPos += this.pongalDir * 1.65;
      if (this.pongalPos >= 98) { this.pongalPos = 98; this.pongalDir = -1; }
      if (this.pongalPos <= 2) { this.pongalPos = 2; this.pongalDir = 1; }
      const cur = this.$('rhythm-cursor');
      if (cur) cur.style.left = `${this.pongalPos}%`;
      this.pongalRAF = requestAnimationFrame(tick);
    };
    this.stopPongalLoop();
    this.pongalRAF = requestAnimationFrame(tick);
  }

  stopPongalLoop() {
    if (this.pongalRAF) {
      cancelAnimationFrame(this.pongalRAF);
      this.pongalRAF = null;
    }
  }

  fanPongalFlame() {
    if (this.$('pongal-modal').classList.contains('hidden')) return;
    const hitSweet = this.pongalPos >= 36 && this.pongalPos <= 64;
    const flame = this.$('pot-flame');
    if (flame) {
      flame.style.transform = hitSweet ? 'scale(1.35)' : 'scale(0.9)';
      setTimeout(() => { flame.style.transform = 'scale(1)'; }, 180);
    }
    if (hitSweet) {
      this.pongalProgress = Math.min(100, this.pongalProgress + 28);
      audio.playRestore();
      this.$('pongal-status').textContent = this.pongalProgress >= 100 ? '🎉 Pongalo Pongal! Overflowing!' : '✨ Perfect heat! Keep fanning!';
    } else {
      this.pongalProgress = Math.min(100, this.pongalProgress + 8);
      audio.playClick();
      this.$('pongal-status').textContent = 'Warming gently… aim for the green sweet spot!';
    }
    this.$('pongal-progress-fill').style.width = `${this.pongalProgress}%`;
    this.$('pongal-progress-pct').textContent = `${Math.round(this.pongalProgress)}%`;
    this.$('pot-foam').style.height = `${12 + this.pongalProgress * 0.28}px`;

    if (this.pongalProgress >= 100) {
      this.stopPongalLoop();
      setTimeout(() => {
        this.hideAllModals();
        window.activeGameScene?.onPongalCooked?.();
      }, 650);
    }
  }

  // ==================== PAUSE, INVENTORY, MAP, VICTORY ====================
  togglePause() {
    const isPaused = !this.$('pause-modal').classList.contains('hidden');
    if (isPaused) {
      this.hideAllModals();
    } else {
      const sc = window.activeGameScene;
      if (sc?.player && sc.zoneId) {
        gameState.recordPosition(sc.zoneId, sc.player.x, sc.player.y);
      }
      SaveSystem.flushPending();
      this.showOnlyOverlay('pause-modal');
    }
  }

  openInventory(defaultTab = 'bag') {
    const s = gameState.state;
    const bagItems = [
      { icon: '◆', name: 'Harvest Crystals', desc: `${s.crystals} collected`, ok: true },
      { icon: '🌾', name: 'Golden Rice', desc: s.ingredients.rice ? 'Collected' : 'Find in Golden Fields', ok: s.ingredients.rice },
      { icon: '🥛', name: 'Fresh Milk', desc: s.ingredients.milk ? 'Collected' : 'Find near Village Hut', ok: s.ingredients.milk },
      { icon: '🎋', name: 'Sacred Sugarcane', desc: s.ingredients.sugarcane ? 'Collected' : 'Find east of Bridge', ok: s.ingredients.sugarcane },
      { icon: '🔔', name: 'Golden Bell Relic', desc: s.relics.goldenBell ? 'Gift from Velli' : 'Rescue Velli', ok: s.relics.goldenBell },
      { icon: '🍲', name: 'Pongal Blessing', desc: s.relics.pongalBlessing ? '+Faster Energy Regen' : 'Cook Pongal Pot', ok: s.relics.pongalBlessing },
      { icon: '☼', name: 'Sun Crystal Shard', desc: s.relics.sunShard ? 'Recovered in Temple' : 'Align Sun Mirrors', ok: s.relics.sunShard },
      { icon: '🪷', name: 'River Lotus', desc: s.relics.riverLotus ? 'River Restored' : 'Restore Water Wheels', ok: s.relics.riverLotus },
      { icon: '⛈', name: 'Storm Lotus', desc: s.relics.stormLotus ? 'Monsoon Cliffs' : 'Light Storm Braziers', ok: s.relics.stormLotus },
      { icon: '👑', name: 'Sky Crown', desc: s.relics.skyCrown ? 'Sky Citadel' : 'Align Cloud Mirrors', ok: s.relics.skyCrown }
    ];
    this.$('inv-panel-bag').innerHTML = `<div class="inv-grid">${bagItems.map((it) => `
      <div class="inv-card ${it.ok ? '' : 'dim'}">
        <span class="inv-card-icon">${it.icon}</span>
        <strong>${it.name}</strong>
        <span>${it.desc}</span>
      </div>`).join('')}</div>`;

    this.$('inv-panel-quests').innerHTML = `<div class="quest-list">${Object.values(s.quests).map((q) => `
      <div class="quest-row ${q.done ? 'done' : ''}">
        <div>
          <strong>${q.title}</strong>
          <small>${q.desc}</small>
        </div>
        <span class="quest-badge">${q.done ? '✓ Complete' : `${q.progress}/${q.target}`}</span>
      </div>`).join('')}</div>`;

    this.$('inv-panel-achievements').innerHTML = `<div class="inv-grid">${ACHIEVEMENTS.map((a) => `
      <div class="inv-card ${s.achievements[a.id] ? '' : 'dim'}">
        <span class="inv-card-icon">${s.achievements[a.id] ? '🏆' : '🔒'}</span>
        <strong>${a.title}</strong>
        <span>${a.desc}</span>
      </div>`).join('')}</div>`;

    const history = Array.isArray(s.playHistory) ? s.playHistory : [];
    const histEl = this.$('inv-panel-history');
    if (histEl) {
      const note = `<p style="font-size:0.76rem;color:#5d3a1a;margin-bottom:10px;">Saved temporarily in this browser only (localStorage) so you can stop and resume right where you left off. Never uploaded anywhere.</p>`;
      histEl.innerHTML = note + (history.length
        ? `<div class="quest-list">${history.map((h) => `
          <div class="quest-row done">
            <div>
              <strong>${h.icon || '✦'} ${h.message}</strong>
              <small>${h.zone || ''}</small>
            </div>
            <span class="quest-badge">${SaveSystem.formatRelativeTime(h.at)}</span>
          </div>`).join('')}</div>`
        : `<p style="font-size:0.84rem;color:#5d3a1a;">Start exploring to record your journey log here!</p>`);
    }

    this.switchInvTab(defaultTab);
    this.showOnlyOverlay('inventory-modal');
  }

  switchInvTab(tab) {
    document.querySelectorAll('.inv-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    ['bag', 'quests', 'achievements', 'history'].forEach((k) => {
      this.$(`inv-panel-${k}`)?.classList.toggle('hidden', k !== tab);
    });
  }

  openMap() {
    const s = gameState.state;
    const grid = this.$('world-map-grid');
    grid.innerHTML = ZONE_ORDER.map((zId) => {
      const m = ZONE_META[zId];
      const unlocked = s.unlockedZones.includes(zId);
      const isCur = s.currentZone === zId;
      return `<button class="map-node ${isCur ? 'current' : ''}" data-zone="${zId}" ${unlocked ? '' : 'disabled'}>
        <span class="zone-icon">${m.displayIcon || m.icon}</span>
        <strong>${m.shortName}</strong>
        <small>${isCur ? 'You are here' : (unlocked ? 'Click to travel' : 'Locked')}</small>
      </button>`;
    }).join('');
    grid.querySelectorAll('.map-node').forEach((btn) => {
      btn.addEventListener('click', () => {
        const zId = btn.dataset.zone;
        this.hideAllModals();
        if (zId === 'sun_sanctuary') {
          this.game.scene.stop('GameScene');
          this.game.scene.start('BossScene');
        } else {
          this.game.scene.stop('BossScene');
          this.game.scene.start('GameScene', { zoneId: zId });
        }
      });
    });
    this.showOnlyOverlay('map-modal');
  }

  showInfo(type) {
    const title = this.$('info-modal-title');
    const body = this.$('info-modal-body');
    if (type === 'controls') {
      title.textContent = 'Controls Guide';
      body.innerHTML = `
        <p><kbd>A</kbd> / <kbd>D</kbd> or <kbd>←</kbd> / <kbd>→</kbd> — Move Aru left &amp; right</p>
        <p><kbd>Space</kbd> / <kbd>W</kbd> / <kbd>↑</kbd> — Jump &amp; Double Jump</p>
        <p><kbd>J</kbd> — <b>Life Pulse</b> (bloom crops, free Velli, cleanse enemies)</p>
        <p><kbd>K</kbd> — <b>Nature Growth</b> (grow climbing vine platforms anywhere)</p>
        <p><kbd>L</kbd> — <b>Sunlight Burst</b> (unlockable solar beam, breaks shields &amp; charges mirrors)</p>
        <p><kbd>E</kbd> — Interact (NPCs, Kolam puzzles, Pongal pot, mirrors, portals)</p>
        <p><kbd>M</kbd> World Map · <kbd>I</kbd> Inventory &amp; Quests · <kbd>Esc</kbd> Pause</p>`;
    } else {
      title.textContent = 'Credits';
      body.innerHTML = `
        <p><b>Festival Fantasy: Kingdom of Golden Harvest</b></p>
        <p>Inspired with love and reverence by <b>Pongal</b>, the South Indian harvest festival of gratitude to the Sun, nature, farmers, and sacred cattle.</p>
        <p>Built with <b>Phaser 3</b>, <b>Vite</b>, <b>GSAP</b>, hand-crafted procedural Canvas artwork, and synthesized <b>Mohanam raga</b> flute &amp; veena Web Audio music.</p>`;
    }
    this.showOnlyOverlay('info-modal');
  }

  showDefeat() {
    this.showOnlyOverlay('defeat-overlay');
  }

  showVictory() {
    this.$('hud').classList.add('hidden');
    this.$('boss-hud').classList.add('hidden');
    this.$('low-hp-vignette')?.classList.add('hidden');
    const s = gameState.state;
    const score = gameState.calculateFinalScore();
    gameState.save();
    const mins = Math.floor(s.playTimeSec / 60);
    const secs = Math.floor(s.playTimeSec % 60);
    const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;
    this.$('victory-stats').innerHTML = `
      <div class="v-stat"><strong>${score}</strong><span>Final Score</span></div>
      <div class="v-stat"><strong>◆ ${s.totalCrystalsInRun || s.crystals}</strong><span>Crystals</span></div>
      <div class="v-stat"><strong>${gameState.getRestorationPercent()}%</strong><span>Healed</span></div>
      <div class="v-stat"><strong>${timeStr}</strong><span>Clear Time</span></div>`;
    const miles = [
      { label: '🐄 Velli Befriended', ok: s.quests.rescue_velli?.done },
      { label: '🍲 Pongal Cooked', ok: s.solvedPuzzles.pongal_pot },
      { label: '☼ Sun Mirrors Aligned', ok: s.solvedPuzzles.sun_mirrors },
      { label: '⛈ Storm Lotus', ok: s.relics.stormLotus },
      { label: '👑 Sky Crown', ok: s.relics.skyCrown }
    ];
    const mEl = this.$('victory-milestones');
    if (mEl) {
      mEl.innerHTML = miles.map((m) => `<span class="milestone-chip ${m.ok ? '' : 'dim'}">${m.label}</span>`).join('');
    }
    const unlocked = ACHIEVEMENTS.filter((a) => s.achievements[a.id]);
    this.$('victory-achievements').innerHTML = unlocked.length
      ? unlocked.map((a) => `<span class="ach-pill">🏆 ${a.title}</span>`).join('')
      : '<span class="ach-pill">🏆 Harvest Restored</span>';
    this.showOnlyOverlay('victory-overlay');
  }

  // ==================== EVENT WIRING ====================
  bindEvents() {
    this.$('btn-play')?.addEventListener('click', () => this.startStory());
    this.$('btn-continue')?.addEventListener('click', () => this.continueGame());
    this.$('btn-city-menu')?.addEventListener('click', () => this.openCityBuilder());
    this.$('btn-victory-city')?.addEventListener('click', () => this.openCityBuilder());
    this.$('btn-city-exit')?.addEventListener('click', () => this.returnToMenu());
    this.$('btn-settings')?.addEventListener('click', () => { this.syncSettingsToInputs(); this.showOnlyOverlay('settings-modal'); });
    this.$('btn-credits')?.addEventListener('click', () => this.showInfo('credits'));
    this.$('btn-howto')?.addEventListener('click', () => this.showInfo('controls'));

    this.$('btn-story-skip')?.addEventListener('click', () => { audio.playClick(); this.launchNewGame(); });
    this.$('btn-story-next')?.addEventListener('click', () => {
      audio.playClick();
      if (this.storyIndex < STORY_SLIDES.length - 1) {
        this.storyIndex += 1;
        this.renderStorySlide();
      } else {
        this.launchNewGame();
      }
    });

    this.$('btn-hud-map')?.addEventListener('click', () => this.openMap());
    this.$('btn-hud-inv')?.addEventListener('click', () => this.openInventory('bag'));
    this.$('btn-hud-pause')?.addEventListener('click', () => this.togglePause());
    this.$('btn-hud-mute')?.addEventListener('click', () => {
      gameState.updateSettings({ muted: !gameState.settings.muted });
    });

    this.$('slot-pulse')?.addEventListener('click', () => window.activeGameScene?.castLifePulse?.());
    this.$('slot-growth')?.addEventListener('click', () => window.activeGameScene?.castNatureGrowth?.());
    this.$('slot-sunburst')?.addEventListener('click', () => window.activeGameScene?.castSunlightBurst?.());

    this.$('btn-dialogue-next')?.addEventListener('click', () => this.advanceDialogue());
    this.$('kolam-canvas')?.addEventListener('click', (e) => this.handleKolamClick(e));
    this.$('btn-kolam-reset')?.addEventListener('click', () => this.activeKolamAltar && this.openKolam(this.activeKolamAltar));
    this.$('btn-kolam-close')?.addEventListener('click', () => this.hideAllModals());

    this.$('btn-pongal-fan')?.addEventListener('click', () => this.fanPongalFlame());
    this.$('btn-pongal-close')?.addEventListener('click', () => this.hideAllModals());
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const inMenu = !this.$('main-menu').classList.contains('hidden');
      const inStory = !this.$('story-overlay').classList.contains('hidden');
      const inVictory = !this.$('victory-overlay').classList.contains('hidden');

      if (e.code === 'Space' && !this.$('pongal-modal').classList.contains('hidden')) {
        e.preventDefault();
        this.fanPongalFlame();
      } else if (e.code === 'Enter' && !this.$('dialogue-box').classList.contains('hidden')) {
        this.advanceDialogue();
      } else if ((e.code === 'Escape' || e.code === 'KeyP') && !inMenu && !inStory && !inVictory) {
        const anyModalOpen = ['pause-modal', 'inventory-modal', 'map-modal', 'settings-modal', 'info-modal', 'kolam-modal', 'pongal-modal']
          .some((id) => !this.$(id)?.classList.contains('hidden'));
        if (anyModalOpen) {
          this.hideAllModals();
        } else {
          this.togglePause();
        }
      } else if (e.code === 'KeyI' && !inMenu && !inStory && !inVictory) {
        const isOpen = !this.$('inventory-modal').classList.contains('hidden');
        if (isOpen) this.hideAllModals();
        else this.openInventory('bag');
      } else if (e.code === 'KeyM' && !inMenu && !inStory && !inVictory) {
        const isOpen = !this.$('map-modal').classList.contains('hidden');
        if (isOpen) this.hideAllModals();
        else this.openMap();
      }
    });

    this.$('btn-pause-resume')?.addEventListener('click', () => this.hideAllModals());
    this.$('btn-pause-restart')?.addEventListener('click', () => {
      this.hideAllModals();
      window.activeGameScene?.respawnAtCheckpoint?.();
    });
    this.$('btn-pause-map')?.addEventListener('click', () => this.openMap());
    this.$('btn-pause-settings')?.addEventListener('click', () => this.showOnlyOverlay('settings-modal'));
    this.$('btn-pause-menu')?.addEventListener('click', () => this.returnToMenu());

    this.$('btn-inv-close')?.addEventListener('click', () => this.hideAllModals());
    document.querySelectorAll('.inv-tab').forEach((tab) => {
      tab.addEventListener('click', () => this.switchInvTab(tab.dataset.tab));
    });

    this.$('btn-map-close')?.addEventListener('click', () => this.hideAllModals());
    this.$('btn-settings-close')?.addEventListener('click', () => {
      if (this.$('hud').classList.contains('hidden')) this.showOnlyOverlay('main-menu');
      else this.hideAllModals();
    });
    this.$('btn-info-close')?.addEventListener('click', () => this.showOnlyOverlay('main-menu'));

    this.$('opt-music')?.addEventListener('input', (e) => gameState.updateSettings({ musicVolume: Number(e.target.value) }));
    this.$('opt-sfx')?.addEventListener('input', (e) => gameState.updateSettings({ sfxVolume: Number(e.target.value) }));
    this.$('opt-mute')?.addEventListener('change', (e) => gameState.updateSettings({ muted: e.target.checked }));
    this.$('opt-touch')?.addEventListener('change', (e) => gameState.updateSettings({ showTouchControls: e.target.checked }));
    this.$('btn-reset-save')?.addEventListener('click', () => {
      SaveSystem.clear();
      this.refreshContinueButton();
      this.showToast('Saved progress deleted.', 'danger');
    });

    this.$('btn-defeat-respawn')?.addEventListener('click', () => {
      this.hideAllModals();
      window.activeGameScene?.respawnAtCheckpoint?.();
    });
    this.$('btn-defeat-menu')?.addEventListener('click', () => this.returnToMenu());

    this.$('btn-victory-replay')?.addEventListener('click', () => this.launchNewGame());
    this.$('btn-victory-menu')?.addEventListener('click', () => this.returnToMenu());

    // First click anywhere unlocks Web Audio gracefully
    window.addEventListener('pointerdown', () => audio.init(), { once: true });

    // Prevent stuck keys when switching tabs or losing window focus (from harvest-festival!)
    const clearTouch = () => {
      const ti = gameState.touchInput;
      ti.left = false;
      ti.right = false;
      ti.jumpHold = false;
      if (window.activeGameScene?.input?.keyboard) {
        window.activeGameScene.input.keyboard.resetKeys();
      }
    };
    window.addEventListener('blur', clearTouch);
    // Save exact position immediately when pausing, switching tabs, or closing browser tab!
    const flushNow = () => {
      const sc = window.activeGameScene;
      if (sc?.player && sc.zoneId) {
        gameState.recordPosition(sc.zoneId, sc.player.x, sc.player.y);
      }
      SaveSystem.flushPending();
    };
    window.addEventListener('beforeunload', flushNow);
    window.addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        flushNow();
        clearTouch();
      }
    });

    // Blur HUD buttons after click so Spacebar always jumps cleanly
    document.querySelectorAll('#hud button').forEach((btn) => {
      btn.addEventListener('click', () => btn.blur());
    });
  }

  returnToMenu() {
    const sc = window.activeGameScene;
    if (sc?.player && sc.zoneId) {
      gameState.recordPosition(sc.zoneId, sc.player.x, sc.player.y);
    }
    SaveSystem.flushPending();
    this.hideAllModals();
    this.$('city-ui')?.classList.add('hidden');
    this.game.scene.stop('GameScene');
    this.game.scene.stop('BossScene');
    this.game.scene.stop('VictoryScene');
    this.game.scene.stop('CityBuilderScene');
    this.game.scene.start('MenuScene');
  }

  bindTouchControls() {
    document.querySelectorAll('.touch-btn').forEach((btn) => {
      const act = btn.dataset.touch;
      const down = (e) => {
        e.preventDefault();
        audio.init();
        const ti = gameState.touchInput;
        if (act === 'left') ti.left = true;
        if (act === 'right') ti.right = true;
        if (act === 'jump') { ti.jumpJust = true; ti.jumpHold = true; }
        if (act === 'pulse') ti.pulseJust = true;
        if (act === 'growth') ti.growthJust = true;
        if (act === 'sunburst') ti.sunburstJust = true;
        if (act === 'interact') ti.interactJust = true;
      };
      const up = (e) => {
        e.preventDefault();
        const ti = gameState.touchInput;
        if (act === 'left') ti.left = false;
        if (act === 'right') ti.right = false;
        if (act === 'jump') ti.jumpHold = false;
      };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
      btn.addEventListener('pointerleave', up);
    });
  }
}
