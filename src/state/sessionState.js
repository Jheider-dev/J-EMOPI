const STORAGE_KEY = 'emopi_session_v1';

const defaultState = {
  avatar: null,
  completedActivities: [],
  introSeen: false,
  soundEnabled: true,
  currentScreen: 'welcome',
  currentActivityId: null,
};

function loadPersistedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);
    return {
      ...defaultState,
      avatar: parsed.avatar === 'nino' || parsed.avatar === 'nina' ? parsed.avatar : null,
      completedActivities: Array.isArray(parsed.completedActivities)
        ? parsed.completedActivities.filter((id) => Number.isInteger(id) && id >= 1 && id <= 12)
        : [],
      introSeen: Boolean(parsed.introSeen),
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return { ...defaultState };
  }
}

class SessionState {
  constructor() {
    this.state = loadPersistedState();
    this.listeners = new Set();
  }

  persist() {
    try {
      const payload = {
        avatar: this.state.avatar,
        completedActivities: this.state.completedActivities,
        introSeen: this.state.introSeen,
        soundEnabled: this.state.soundEnabled,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Almacenamiento restringido
    }
  }

  emit() {
    const snapshot = this.getState();
    this.listeners.forEach((listener) => listener(snapshot));
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getState() {
    return {
      ...this.state,
      completedActivities: [...this.state.completedActivities],
    };
  }

  setScreen(screenName, activityId = null) {
    this.state.currentScreen = screenName;
    this.state.currentActivityId = activityId;
    this.emit();
  }

  setAvatar(avatarId) {
    if (avatarId !== 'nino' && avatarId !== 'nina') return;
    this.state.avatar = avatarId;
    this.persist();
    this.emit();
  }

  markIntroSeen() {
    this.state.introSeen = true;
    this.persist();
    this.emit();
  }

  markActivityCompleted(activityId) {
    const numericId = Number(activityId);
    if (!Number.isInteger(numericId) || numericId < 1 || numericId > 12) return;
    if (!this.state.completedActivities.includes(numericId)) {
      this.state.completedActivities.push(numericId);
      this.state.completedActivities.sort((a, b) => a - b);
      this.persist();
      this.emit();
    }
  }

  isActivityCompleted(activityId) {
    return this.state.completedActivities.includes(Number(activityId));
  }

  isZoneCompleted(activityIds) {
    return (
      Array.isArray(activityIds) &&
      activityIds.length > 0 &&
      activityIds.every((id) => this.isActivityCompleted(id))
    );
  }

  getCompletedCount() {
    return this.state.completedActivities.length;
  }

  resetProgress() {
    this.state.completedActivities = [];
    this.persist();
    this.emit();
  }

  resetSession() {
    this.state.avatar = null;
    this.state.completedActivities = [];
    this.state.introSeen = false;
    this.persist();
    this.emit();
  }

  toggleSound() {
    this.state.soundEnabled = !this.state.soundEnabled;
    this.persist();
    this.emit();
    return this.state.soundEnabled;
  }
}

export const sessionState = new SessionState();
