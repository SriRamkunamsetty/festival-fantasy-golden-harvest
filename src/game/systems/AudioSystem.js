import { gameState } from '../state/GameState.js';

// South Indian Mohanam (major pentatonic) scale frequencies across octaves
// Sa, Ri2, Ga3, Pa, Dha2 — joyful, serene Pongal melody mood
const MOHANAM = {
  Sa3: 261.63, Ri3: 293.66, Ga3: 329.63, Pa3: 392.00, Dha3: 440.00,
  Sa4: 523.25, Ri4: 587.33, Ga4: 659.25, Pa4: 783.99, Dha4: 880.00,
  Sa5: 1046.50
};

// Dramatic raga-inspired dark drone scale for Boss Sanctuary
const BOSS_NOTES = [196.0, 207.65, 246.94, 293.66, 311.13, 392.0];

class AudioManager {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.droneOsc = null;
    this.droneGain = null;
    this.musicTimer = null;
    this.step = 0;
    this.currentMood = 'menu';
    this.unlocked = false;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.applyVolumes();
      this.unlocked = true;
      this.startAmbienceLoop();
    } catch {
      this.ctx = null;
    }
  }

  applyVolumes() {
    if (!this.ctx) return;
    const { musicVolume, sfxVolume, muted } = gameState.settings;
    const t = this.ctx.currentTime;
    this.musicGain.gain.setTargetAtTime(muted ? 0 : musicVolume * 0.42, t, 0.08);
    this.sfxGain.gain.setTargetAtTime(muted ? 0 : sfxVolume * 0.65, t, 0.04);
  }

  setMood(mood) {
    if (this.currentMood === mood) return;
    this.currentMood = mood;
    this.step = 0;
  }

  startAmbienceLoop() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    // Warm tanpura-like drone
    this.startDrone();

    const flutePatterns = {
      menu: [MOHANAM.Pa4, MOHANAM.Ga4, MOHANAM.Ri4, MOHANAM.Ga4, MOHANAM.Sa4, null, MOHANAM.Dha3, MOHANAM.Sa4, MOHANAM.Ri4, MOHANAM.Ga4, MOHANAM.Pa4, null, MOHANAM.Dha4, MOHANAM.Pa4, MOHANAM.Ga4, MOHANAM.Ri4],
      golden_fields: [MOHANAM.Sa4, MOHANAM.Ri4, MOHANAM.Ga4, MOHANAM.Pa4, null, MOHANAM.Ga4, MOHANAM.Ri4, MOHANAM.Sa4, MOHANAM.Dha3, MOHANAM.Sa4, MOHANAM.Ri4, null, MOHANAM.Ga4, MOHANAM.Pa4, MOHANAM.Dha4, MOHANAM.Pa4],
      sugarcane_forest: [MOHANAM.Ga4, null, MOHANAM.Dha4, MOHANAM.Pa4, MOHANAM.Ga4, MOHANAM.Ri4, null, MOHANAM.Dha3, MOHANAM.Sa4, MOHANAM.Ga4, MOHANAM.Pa4, null, MOHANAM.Ri4, MOHANAM.Sa4, MOHANAM.Dha3, MOHANAM.Sa4],
      sun_temple: [MOHANAM.Dha3, null, MOHANAM.Sa4, MOHANAM.Pa4, null, MOHANAM.Dha4, MOHANAM.Pa4, MOHANAM.Ga4, MOHANAM.Ri4, null, MOHANAM.Ga4, MOHANAM.Sa4, MOHANAM.Dha3, null, MOHANAM.Sa4, null],
      harvest_river: [MOHANAM.Pa4, MOHANAM.Dha4, MOHANAM.Sa5, MOHANAM.Dha4, MOHANAM.Pa4, MOHANAM.Ga4, MOHANAM.Ri4, MOHANAM.Ga4, MOHANAM.Pa4, null, MOHANAM.Ga4, MOHANAM.Sa4, MOHANAM.Ri4, MOHANAM.Ga4, MOHANAM.Pa4, null],
      monsoon_terraces: [MOHANAM.Dha3, MOHANAM.Sa4, MOHANAM.Ri4, null, MOHANAM.Ga4, MOHANAM.Pa4, MOHANAM.Ga4, MOHANAM.Ri4, MOHANAM.Sa4, null, MOHANAM.Dha3, MOHANAM.Pa3, MOHANAM.Dha3, null, MOHANAM.Sa4, null],
      sky_citadel: [MOHANAM.Sa5, null, MOHANAM.Dha4, MOHANAM.Pa4, MOHANAM.Dha4, MOHANAM.Sa5, null, MOHANAM.Pa4, MOHANAM.Ga4, MOHANAM.Pa4, MOHANAM.Dha4, null, MOHANAM.Pa4, MOHANAM.Ga4, MOHANAM.Ri4, MOHANAM.Ga4],
      victory: [MOHANAM.Sa4, MOHANAM.Ga4, MOHANAM.Pa4, MOHANAM.Sa5, MOHANAM.Dha4, MOHANAM.Pa4, MOHANAM.Ga4, MOHANAM.Pa4, MOHANAM.Sa5, null, MOHANAM.Dha4, MOHANAM.Sa5, MOHANAM.Pa4, MOHANAM.Ga4, MOHANAM.Ri4, MOHANAM.Sa4]
    };

    const veenaPlucks = [MOHANAM.Sa3, MOHANAM.Pa3, MOHANAM.Sa3, MOHANAM.Dha3];

    this.musicTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || gameState.settings.muted) return;
      const idx = this.step % 16;

      if (this.currentMood === 'boss') {
        if (idx % 2 === 0) {
          const note = BOSS_NOTES[(idx * 3 + Math.floor(this.step / 16)) % BOSS_NOTES.length];
          this.playVeena(note * 0.5, 0.24, 0.5);
        }
        if (idx % 4 === 0) this.playMridangam(idx === 0 ? 110 : 78, 0.22);
        if (idx % 4 === 2) this.playMridangam(165, 0.14);
      } else {
        const pattern = flutePatterns[this.currentMood] || flutePatterns.golden_fields;
        const note = pattern[idx];
        if (note) {
          this.playFlute(note, 0.52, this.currentMood === 'victory' ? 0.16 : 0.12);
        }
        if (idx % 4 === 0) {
          this.playVeena(veenaPlucks[(idx / 4) % veenaPlucks.length], 0.13, 0.9);
          this.playMridangam(92, idx === 0 ? 0.13 : 0.08);
        } else if (idx % 4 === 2 && this.currentMood !== 'sun_temple') {
          this.playMridangam(175, 0.055);
        }
      }
      this.step += 1;
    }, 360);
  }

  startDrone() {
    if (!this.ctx || this.droneOsc) return;
    try {
      this.droneOsc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      this.droneGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      this.droneOsc.type = 'triangle';
      osc2.type = 'sine';
      this.droneOsc.frequency.value = 130.81; // C3
      osc2.frequency.value = 196.0; // G3
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      this.droneGain.gain.value = 0.045;
      this.droneOsc.connect(filter);
      osc2.connect(filter);
      filter.connect(this.droneGain);
      this.droneGain.connect(this.musicGain);
      this.droneOsc.start();
      osc2.start();
    } catch {
      // ignore audio init error
    }
  }

  playFlute(freq, duration = 0.5, vol = 0.12) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.985, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.06);
    filter.type = 'lowpass';
    filter.frequency.value = freq * 2.5;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + duration + 0.04);
  }

  playVeena(freq, vol = 0.14, duration = 0.7) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 5, t);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.4, t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + duration + 0.04);
  }

  playMridangam(pitch = 95, vol = 0.12) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch * 1.5, t);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.65, t + 0.12);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  // ==================== SOUND EFFECTS ====================
  sfxTone(freq, endFreq, duration, type = 'sine', vol = 0.2) {
    this.init();
    if (!this.ctx || gameState.settings.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + duration + 0.03);
  }

  playClick() { this.sfxTone(540, 760, 0.08, 'triangle', 0.14); }
  playJump() { this.sfxTone(260, 520, 0.14, 'sine', 0.16); }
  playDoubleJump() { this.sfxTone(380, 740, 0.17, 'triangle', 0.18); }
  playLand() { this.sfxTone(120, 62, 0.07, 'triangle', 0.12); }
  playStep() { this.sfxTone(110 + Math.random() * 25, 70, 0.04, 'triangle', 0.05); }

  playCrystal() {
    this.sfxTone(784, 784, 0.18, 'sine', 0.2);
    setTimeout(() => this.sfxTone(1046.5, 1318, 0.28, 'triangle', 0.2), 65);
  }

  playLifePulse() {
    this.sfxTone(240, 680, 0.42, 'sine', 0.22);
    setTimeout(() => this.sfxTone(523.25, 783.99, 0.45, 'triangle', 0.15), 80);
  }

  playGrowth() {
    this.sfxTone(190, 480, 0.3, 'triangle', 0.18);
    setTimeout(() => this.sfxTone(330, 660, 0.28, 'sine', 0.15), 90);
  }

  playSunBurst() {
    this.sfxTone(520, 980, 0.36, 'sawtooth', 0.14);
    setTimeout(() => this.sfxTone(784, 1568, 0.38, 'triangle', 0.18), 50);
  }

  playRestore() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.sfxTone(f, f * 1.02, 0.28, 'triangle', 0.16), i * 70);
    });
  }

  playHurt() { this.sfxTone(220, 85, 0.24, 'sawtooth', 0.22); }
  playEnemyHit() { this.sfxTone(340, 140, 0.14, 'square', 0.14); }
  playMirror() { this.sfxTone(640, 920, 0.16, 'sine', 0.18); }
  playWaterWheel() { this.sfxTone(180, 320, 0.48, 'triangle', 0.18); }
  playBossRoar() { this.sfxTone(135, 58, 0.65, 'sawtooth', 0.28); }
  playCattleBell() {
    this.sfxTone(880, 860, 0.42, 'sine', 0.16);
    setTimeout(() => this.sfxTone(1174, 1140, 0.36, 'sine', 0.12), 140);
  }
  playVictory() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      setTimeout(() => this.sfxTone(f, f, 0.55, 'triangle', 0.2), i * 110);
    });
  }
}

export const audio = new AudioManager();
