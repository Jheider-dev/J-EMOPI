const DEMO_STORAGE_KEY = 'emopi_demo_mode_v1';

function detectInitialDemoMode() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('demo') === '1' || params.get('placeholders') === '1') {
      return true;
    }
    if (params.get('demo') === '0') {
      return false;
    }
    const stored = window.localStorage.getItem(DEMO_STORAGE_KEY);
    return stored === 'true';
  } catch {
    return false;
  }
}

class AppConfig {
  constructor() {
    this.demoMode = detectInitialDemoMode();
    this.listeners = new Set();
  }

  isDemoMode() {
    return this.demoMode;
  }

  setDemoMode(enabled) {
    this.demoMode = Boolean(enabled);
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, String(this.demoMode));
    } catch {
      // Almacenamiento restringido
    }
    this.listeners.forEach((listener) => listener(this.demoMode));
    return this.demoMode;
  }

  toggleDemoMode() {
    return this.setDemoMode(!this.demoMode);
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

export const appConfig = new AppConfig();
