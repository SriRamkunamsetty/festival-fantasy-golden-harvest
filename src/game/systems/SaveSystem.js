import { STORAGE_KEY } from '../constants.js';

export function createDefaultSettings() {
  return {
    musicVolume: 0.42,
    sfxVolume: 0.72,
    muted: false,
    showTouchControls: false
  };
}

let pendingTimer = null;
let pendingPayload = null;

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
    if (pendingTimer) {
      clearTimeout(pendingTimer);
      pendingTimer = null;
    }
    pendingPayload = null;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...payload,
        savedAt: Date.now(),
        version: 2
      }));
      return true;
    } catch {
      return false;
    }
  }

  // Coalesced non-blocking save so frequent pickups/movement never hitch FPS
  static scheduleSave(payload, delayMs = 650) {
    pendingPayload = payload;
    if (pendingTimer) return;
    pendingTimer = setTimeout(() => {
      const data = pendingPayload;
      pendingTimer = null;
      pendingPayload = null;
      if (data) SaveSystem.save(data);
    }, delayMs);
  }

  static flushPending() {
    if (pendingPayload) {
      SaveSystem.save(pendingPayload);
    }
  }

  static formatRelativeTime(ts) {
    if (!ts) return '';
    const diffSec = Math.max(0, Math.round((Date.now() - ts) / 1000));
    if (diffSec < 10) return 'just now';
    if (diffSec < 60) return `${diffSec}s ago`;
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  static clear() {
    if (pendingTimer) {
      clearTimeout(pendingTimer);
      pendingTimer = null;
    }
    pendingPayload = null;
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
