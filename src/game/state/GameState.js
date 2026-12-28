import { SaveSystem } from '../systems/SaveSystem.js';
import { ACHIEVEMENTS, ZONE_META, ZONE_ORDER } from '../constants.js';

export function createFreshState() {
  return {
    started: false,
    currentZone: 'golden_fields',
    unlockedZones: ['golden_fields'],
    checkpoint: { zone: 'golden_fields', x: 160, y: 470 },
    hp: 6,
    maxHp: 6,
    energy: 100,
    maxEnergy: 100,
    crystals: 0,
    totalCrystalsInRun: 0,
    ingredients: {
      rice: false,
      milk: false,
      sugarcane: false
    },
    relics: {
      goldenBell: false,
      sunShard: false,
      riverLotus: false,
      pongalBlessing: false,
      stormLotus: false,
      skyCrown: false
    },
    abilities: {
      pulse: true,
      growth: true,
      sunburst: false
    },
    cooldowns: {
      pulse: 0,
      growth: 0,
      sunburst: 0
    },
    restoredIds: {},
    collectedIds: {},
    solvedPuzzles: {
      kolam_fields: false,
      pongal_pot: false,
      kolam_temple: false,
      sun_mirrors: false,
      water_wheels: false,
      kolam_monsoon: false,
      monsoon_braziers: false,
      citadel_mirrors: false
    },
    cityPlots: {}, // plotIdx -> { id: buildingId, level: 1..3 }
    lastPosition: { zone: 'golden_fields', x: 150, y: 500 },
    playHistory: [], // Temporary browser-only recent session log (max 16 entries)
    quests: {
      main_fields: { id: 'main_fields', title: 'Revive the Golden Paddy Fields', desc: 'Restore 3 withered paddy plots with Life Pulse (J).', progress: 0, target: 3, done: false },
      pongal_feast: { id: 'pongal_feast', title: 'Sacred Pongal Offering', desc: 'Gather Rice, Milk & Sugarcane, then cook at the Pongal Pot (E).', progress: 0, target: 4, done: false },
      rescue_velli: { id: 'rescue_velli', title: 'Velli the Sacred Bull', desc: 'Clear the corrupted vines trapping Velli and soothe him (E).', progress: 0, target: 1, done: false },
      kolam_blessing: { id: 'kolam_blessing', title: 'Living Kolam Blessing', desc: 'Complete the village Kolam sequence to open the crystal cache.', progress: 0, target: 1, done: false },
      unlock_sunburst: { id: 'unlock_sunburst', title: 'Awaken Sunlight Burst', desc: 'Reach the Sun Shrine inside Mystic Sugarcane Forest.', progress: 0, target: 1, done: false },
      temple_crystal: { id: 'temple_crystal', title: 'Light the Sun Temple', desc: 'Rotate the golden mirrors to beam sunlight into the Sun Crystal.', progress: 0, target: 1, done: false },
      restore_river: { id: 'restore_river', title: 'River of Harvest', desc: 'Restore both ancient water wheels to revive the river.', progress: 0, target: 2, done: false },
      ignite_monsoon: { id: 'ignite_monsoon', title: 'Twilight Storm Braziers', desc: 'Ignite both ancient braziers in Twilight Monsoon Terraces.', progress: 0, target: 2, done: false },
      claim_sky_crown: { id: 'claim_sky_crown', title: 'Crown of the Sky Citadel', desc: 'Align the Cloud Mirrors high in the Floating Sky Citadel.', progress: 0, target: 1, done: false },
      defeat_guardian: { id: 'defeat_guardian', title: 'Awaken the Sun Guardian', desc: 'Defeat The Withered Sun Guardian in the Sanctuary.', progress: 0, target: 1, done: false }
    },
    achievements: {},
    defeatedEnemies: 0,
    damageTaken: 0,
    bestScore: 0,
    playTimeSec: 0,
    victory: false
  };
}

class GameStateManager {
  constructor() {
    this.listeners = new Set();
    this.settings = SaveSystem.loadSettings();
    this.state = createFreshState();
    this.touchInput = {
      left: false,
      right: false,
      jumpJust: false,
      jumpHold: false,
      pulseJust: false,
      growthJust: false,
      sunburstJust: false,
      interactJust: false
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(event = 'update', detail = null) {
    this.listeners.forEach((fn) => fn(this.state, event, detail));
  }

  resetNewGame() {
    this.state = createFreshState();
    this.state.started = true;
    this.save();
    this.emit('reset');
  }

  loadFromSave() {
    const saved = SaveSystem.load();
    if (!saved) return false;
    const fresh = createFreshState();
    this.state = {
      ...fresh,
      ...saved,
      ingredients: { ...fresh.ingredients, ...(saved.ingredients || {}) },
      relics: { ...fresh.relics, ...(saved.relics || {}) },
      abilities: { ...fresh.abilities, ...(saved.abilities || {}) },
      solvedPuzzles: { ...fresh.solvedPuzzles, ...(saved.solvedPuzzles || {}) },
      restoredIds: { ...(saved.restoredIds || {}) },
      collectedIds: { ...(saved.collectedIds || {}) },
      achievements: { ...(saved.achievements || {}) },
      cityPlots: { ...(saved.cityPlots || {}) },
      lastPosition: saved.lastPosition ? { ...saved.lastPosition } : { zone: saved.currentZone || 'golden_fields', x: 150, y: 500 },
      playHistory: Array.isArray(saved.playHistory) ? saved.playHistory.slice(0, 16) : [],
      cooldowns: { pulse: 0, growth: 0, sunburst: 0 }
    };
    if (saved.quests) {
      Object.keys(fresh.quests).forEach((k) => {
        if (saved.quests[k]) this.state.quests[k] = { ...fresh.quests[k], ...saved.quests[k] };
      });
    }
    this.emit('loaded');
    return true;
  }

  save(immediate = true) {
    if (!this.state.started) return;
    if (immediate) SaveSystem.save(this.state);
    else SaveSystem.scheduleSave(this.state);
  }

  recordPosition(zoneId, x, y) {
    this.state.currentZone = zoneId;
    this.state.lastPosition = { zone: zoneId, x: Math.round(x), y: Math.round(y) };
    this.save(false);
  }

  logHistory(message, icon = '✦') {
    if (!Array.isArray(this.state.playHistory)) this.state.playHistory = [];
    this.state.playHistory.unshift({
      icon,
      message,
      zone: ZONE_META[this.state.currentZone]?.shortName || this.state.currentZone,
      at: Date.now()
    });
    if (this.state.playHistory.length > 16) {
      this.state.playHistory.length = 16;
    }
    this.save(false);
  }

  unlockZone(zoneId) {
    if (!this.state.unlockedZones.includes(zoneId)) {
      this.state.unlockedZones.push(zoneId);
      this.logHistory(`Discovered ${ZONE_META[zoneId]?.name || zoneId}`, '🗺');
      this.save();
      this.emit('toast', {
        text: `Unlocked ${ZONE_META[zoneId]?.name || zoneId}!`,
        type: 'sun'
      });
    }
  }

  addCrystals(amount = 1) {
    this.state.crystals += amount;
    this.state.totalCrystalsInRun += amount;
    this.save(false);
    this.emit('update');
  }

  heal(amount = 1) {
    this.state.hp = Math.min(this.state.maxHp, this.state.hp + amount);
    this.emit('update');
  }

  damage(amount = 1) {
    this.state.hp = Math.max(0, this.state.hp - amount);
    this.state.damageTaken = (this.state.damageTaken || 0) + amount;
    this.emit('update');
    return this.state.hp;
  }

  calculateFinalScore() {
    const s = this.state;
    const restoredCount = Object.keys(s.restoredIds || {}).length;
    const solvedCount = Object.values(s.solvedPuzzles || {}).filter(Boolean).length;
    const base =
      (s.totalCrystalsInRun || s.crystals) * 4 +
      restoredCount * 45 +
      solvedCount * 150 +
      (s.solvedPuzzles?.pongal_pot ? 250 : 0) +
      (s.quests?.rescue_velli?.done ? 200 : 0) +
      (s.victory ? 600 : 0);
    const penalty = Math.min(250, (s.damageTaken || 0) * 18);
    const score = Math.max(0, Math.round(base - penalty));
    if (score > (s.bestScore || 0)) s.bestScore = score;
    return score;
  }

  spendEnergy(cost) {
    if (this.state.energy < cost) return false;
    this.state.energy = Math.max(0, this.state.energy - cost);
    this.emit('update');
    return true;
  }

  regenEnergy(deltaSec) {
    const rate = this.state.relics.pongalBlessing ? 18 : 13;
    let dirty = false;
    if (this.state.energy < this.state.maxEnergy) {
      this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + rate * deltaSec);
      dirty = true;
    }
    for (const k of ['pulse', 'growth', 'sunburst']) {
      if (this.state.cooldowns[k] > 0) {
        this.state.cooldowns[k] = Math.max(0, this.state.cooldowns[k] - deltaSec);
        dirty = true;
      }
    }
    // Throttle continuous energy/cooldown HUD emissions to ~12 Hz for buttery FPS
    if (dirty) {
      this._hudAccum = (this._hudAccum || 0) + deltaSec;
      if (this._hudAccum >= 0.085 || this.state.energy >= this.state.maxEnergy) {
        this._hudAccum = 0;
        this.emit('energy');
      }
    }
  }

  markRestored(id) {
    if (!this.state.restoredIds[id]) {
      this.state.restoredIds[id] = true;
      this.logHistory(`Restored nature (${id.replace(/_/g, ' ')})`, '❀');
      this.unlockAchievement('first_bloom');
      this.save(false);
      this.emit('update');
      return true;
    }
    return false;
  }

  getRestorationPercent() {
    const count = Object.keys(this.state.restoredIds).length;
    const solved = Object.values(this.state.solvedPuzzles).filter(Boolean).length;
    const pct = Math.min(100, Math.round(((count + solved * 2) / 34) * 100));
    return pct;
  }

  unlockAchievement(id) {
    if (this.state.achievements[id]) return false;
    this.state.achievements[id] = true;
    const meta = ACHIEVEMENTS.find((a) => a.id === id);
    if (meta) {
      this.emit('toast', { text: `🏆 Achievement: ${meta.title}`, type: 'sun' });
    }
    this.save();
    this.emit('update');
    return true;
  }

  setQuestProgress(id, progress, done = null) {
    const q = this.state.quests[id];
    if (!q) return;
    q.progress = Math.min(q.target, progress);
    const shouldComplete = done === true || q.progress >= q.target;
    if (shouldComplete && !q.done) {
      q.done = true;
      q.progress = q.target;
      this.logHistory(`Completed quest: ${q.title}`, '✦');
      this.emit('toast', { text: `✦ Quest Complete: ${q.title}`, type: 'emerald' });
      this.save();
    }
    this.emit('update');
  }

  getActiveObjectiveText() {
    const z = this.state.currentZone;
    const qs = this.state.quests;
    if (z === 'golden_fields') {
      if (!qs.main_fields.done) return `Restore withered crops (${qs.main_fields.progress}/${qs.main_fields.target}) with [J]`;
      if (!qs.rescue_velli.done) return 'Clear vines & soothe Velli the Sacred Bull [E]';
      if (!qs.pongal_feast.done) {
        const ings = Object.values(this.state.ingredients).filter(Boolean).length;
        if (ings < 3) return `Gather Pongal ingredients (${ings}/3) for the village pot`;
        return 'Cook the Magical Pongal Pot at the village hearth [E]';
      }
      return 'Head east through the portal to Mystic Sugarcane Forest →';
    }
    if (z === 'sugarcane_forest') {
      if (!this.state.abilities.sunburst) return 'Climb living vines [K] to the Sunlight Burst Shrine';
      return 'Continue east to the Ancient Sun Temple →';
    }
    if (z === 'sun_temple') {
      if (!this.state.solvedPuzzles.sun_mirrors) return 'Rotate golden mirrors [E] to align the Sunbeam';
      return 'Take the Sun Crystal shard & proceed to River of Harvest →';
    }
    if (z === 'harvest_river') {
      if (!qs.restore_river.done) return `Restore ancient water wheels (${qs.restore_river.progress}/${qs.restore_river.target})`;
      return 'Cross the lotus river to Twilight Monsoon Terraces →';
    }
    if (z === 'monsoon_terraces') {
      if (!qs.ignite_monsoon.done) return `Ignite ancient storm braziers (${qs.ignite_monsoon.progress}/${qs.ignite_monsoon.target}) with [J]/[L]`;
      return 'Ascend east to the Floating Sky Citadel →';
    }
    if (z === 'sky_citadel') {
      if (!this.state.solvedPuzzles.citadel_mirrors) return 'Align the Cloud Mirrors [E]/[L] to claim the Sky Crown';
      return 'Enter the Sun Guardian Sanctuary →';
    }
    return 'Defeat The Withered Sun Guardian & restore the Sun Crystal!';
  }

  updateSettings(partial) {
    this.settings = { ...this.settings, ...partial };
    SaveSystem.saveSettings(this.settings);
    this.emit('settings', this.settings);
  }

  getUnlockedZoneIndex() {
    return ZONE_ORDER.indexOf(this.state.currentZone);
  }

  notify(text, type = 'emerald') {
    this.emit('toast', { text, type });
  }
}

export const gameState = new GameStateManager();
