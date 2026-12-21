const SETTINGS_STORAGE_KEY = 'emopi_settings_v1';
const LEGACY_DEMO_KEY = 'emopi_demo_mode_v1';

const SPEECH_RATES = {
  normal: 0.94,
  slow: 0.78,
};

function detectSystemReducedMotion() {
  try {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false;
  }
}

function getDefaultSettings() {
  return {
    autoReadEnabled: true,
    softAnimationsEnabled: !detectSystemReducedMotion(),
    voiceSpeed: 'normal',
  };
}

function loadPersistedSettings() {
  const defaults = getDefaultSettings();
  try {
    if (typeof window === 'undefined' || !window.localStorage) return defaults;
    window.localStorage.removeItem(LEGACY_DEMO_KEY);
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      autoReadEnabled:
        typeof parsed.autoReadEnabled === 'boolean'
          ? parsed.autoReadEnabled
          : defaults.autoReadEnabled,
      softAnimationsEnabled:
        typeof parsed.softAnimationsEnabled === 'boolean'
          ? parsed.softAnimationsEnabled
          : defaults.softAnimationsEnabled,
      voiceSpeed: parsed.voiceSpeed === 'slow' ? 'slow' : 'normal',
    };
  } catch {
    return defaults;
  }
}

class AppConfig {
  constructor() {
    this.settings = loadPersistedSettings();
    this.listeners = new Set();
  }

  persist() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
      }
    } catch {
      // Almacenamiento restringido
    }
  }

  emit() {
    const snapshot = this.getSettings();
    this.listeners.forEach((listener) => listener(snapshot));
  }

  getSettings() {
    return { ...this.settings };
  }

  isAutoReadEnabled() {
    return this.settings.autoReadEnabled;
  }

  setAutoReadEnabled(enabled) {
    this.settings.autoReadEnabled = Boolean(enabled);
    this.persist();
    this.emit();
    return this.settings.autoReadEnabled;
  }

  toggleAutoRead() {
    return this.setAutoReadEnabled(!this.settings.autoReadEnabled);
  }

  isSoftAnimationsEnabled() {
    return this.settings.softAnimationsEnabled;
  }

  setSoftAnimationsEnabled(enabled) {
    this.settings.softAnimationsEnabled = Boolean(enabled);
    this.persist();
    this.emit();
    return this.settings.softAnimationsEnabled;
  }

  toggleSoftAnimations() {
    return this.setSoftAnimationsEnabled(!this.settings.softAnimationsEnabled);
  }

  getVoiceSpeed() {
    return this.settings.voiceSpeed;
  }

  setVoiceSpeed(speed) {
    this.settings.voiceSpeed = speed === 'slow' ? 'slow' : 'normal';
    this.persist();
    this.emit();
    return this.settings.voiceSpeed;
  }

  getSpeechRate() {
    return SPEECH_RATES[this.settings.voiceSpeed] || SPEECH_RATES.normal;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

export const appConfig = new AppConfig();
