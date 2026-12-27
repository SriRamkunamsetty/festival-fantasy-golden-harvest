import { STORAGE_KEY } from '../constants.js';

export function createDefaultSettings() {
  return {
    musicVolume: 0.42,
    sfxVolume: 0.72,
    muted: false,
    showTouchControls: false
  };
}

export class SaveSystem {
  static load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return null;
      return data;
    } catch {
      return null;
    }
  }

  static save(payload) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...payload,
        savedAt: Date.now(),
        version: 1
      }));
      return true;
    } catch {
      return false;
    }
  }

  static clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch {
      return false;
    }
  }

  static hasSave() {
    const s = SaveSystem.load();
    return Boolean(s && s.started);
  }

  static loadSettings() {
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY}_settings`);
      if (!raw) return createDefaultSettings();
      return { ...createDefaultSettings(), ...JSON.parse(raw) };
    } catch {
      return createDefaultSettings();
    }
  }

  static saveSettings(settings) {
    try {
      localStorage.setItem(`${STORAGE_KEY}_settings`, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
  }
}
