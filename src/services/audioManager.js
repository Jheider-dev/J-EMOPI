import { ASSETS_CONFIG } from '../data/assetsConfig.js';
import { appConfig } from '../data/appConfig.js';

const SYNTH_PRESETS = {
  tap: [{ freq: 520, dur: 0.08, type: 'sine', gain: 0.08 }],
  success: [
    { freq: 523.25, dur: 0.11, delay: 0, type: 'triangle', gain: 0.1 },
    { freq: 659.25, dur: 0.14, delay: 0.1, type: 'triangle', gain: 0.11 },
    { freq: 783.99, dur: 0.22, delay: 0.2, type: 'triangle', gain: 0.12 },
  ],
  retry: [
    { freq: 392, dur: 0.12, delay: 0, type: 'sine', gain: 0.08 },
    { freq: 349.23, dur: 0.16, delay: 0.11, type: 'sine', gain: 0.07 },
  ],
  celebration: [
    { freq: 523.25, dur: 0.1, delay: 0, type: 'triangle', gain: 0.1 },
    { freq: 659.25, dur: 0.1, delay: 0.09, type: 'triangle', gain: 0.1 },
    { freq: 783.99, dur: 0.12, delay: 0.18, type: 'triangle', gain: 0.11 },
    { freq: 1046.5, dur: 0.28, delay: 0.28, type: 'triangle', gain: 0.12 },
  ],
  magic: [
    { freq: 587.33, dur: 0.08, delay: 0, type: 'sine', gain: 0.08 },
    { freq: 783.99, dur: 0.08, delay: 0.07, type: 'sine', gain: 0.09 },
    { freq: 1046.5, dur: 0.14, delay: 0.14, type: 'triangle', gain: 0.1 },
    { freq: 1318.5, dur: 0.2, delay: 0.22, type: 'sine', gain: 0.09 },
  ],
  storm: [
    { freq: 150, dur: 0.22, delay: 0, type: 'sine', gain: 0.07 },
    { freq: 120, dur: 0.28, delay: 0.18, type: 'triangle', gain: 0.06 },
  ],
  yuck: [
    { freq: 330, dur: 0.11, delay: 0, type: 'triangle', gain: 0.08 },
    { freq: 247, dur: 0.16, delay: 0.1, type: 'sine', gain: 0.08 },
  ],
  spark: [
    { freq: 660, dur: 0.07, delay: 0, type: 'triangle', gain: 0.08 },
    { freq: 880, dur: 0.1, delay: 0.06, type: 'sine', gain: 0.08 },
  ],
  breathe: [
    { freq: 392, dur: 0.35, delay: 0, type: 'sine', gain: 0.07 },
    { freq: 493.88, dur: 0.42, delay: 0.3, type: 'sine', gain: 0.07 },
    { freq: 587.33, dur: 0.5, delay: 0.65, type: 'sine', gain: 0.06 },
  ],
};

class AudioManager {
  constructor() {
    this.muted = false;
    this.unlocked = false;
    this.voiceToken = 0;
    this.activeVoiceAudio = null;
    this.activeVoiceCancel = null;
    this.activeSfxAudios = new Set();
    this.activeOscillators = new Set();
    this.activeFallbackTimer = null;
    this.missingAssets = new Set();
    this.preloadedAssets = new Set();
    this.listeners = new Set();
    this.audioCtx = null;
    this.currentStatus = { status: 'idle', label: '', src: '' };

    appConfig.subscribe(() => {
      this.resetAssetCache();
    });
  }

  installUnlockHook() {
    if (typeof window === 'undefined' || this.unlockInstalled) return;
    this.unlockInstalled = true;

    const unlock = () => {
      this.unlocked = true;
      const ctx = this.getAudioContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };

    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true, passive: true });
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.currentStatus);
    return () => this.listeners.delete(listener);
  }

  emit(payload) {
    this.currentStatus = payload;
    this.listeners.forEach((listener) => listener(payload));
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) {
      this.stopAll();
    }
  }

  isMuted() {
    return this.muted;
  }

  resetAssetCache() {
    this.missingAssets.clear();
    this.preloadedAssets.clear();
  }

  preloadAudio(srcList = []) {
    if (typeof window === 'undefined' || appConfig.isDemoMode()) return;
    srcList.forEach((src) => {
      if (!src || this.missingAssets.has(src) || this.preloadedAssets.has(src)) return;
      this.preloadedAssets.add(src);
      try {
        const audio = new Audio();
        audio.preload = 'metadata';
        audio.onerror = () => {
          this.missingAssets.add(src);
          audio.onerror = null;
        };
        audio.src = src;
      } catch {
        this.missingAssets.add(src);
      }
    });
  }

  getAudioContext() {
    if (typeof window === 'undefined') return null;
    if (this.audioCtx) return this.audioCtx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
      this.audioCtx = new Ctx();
      return this.audioCtx;
    } catch {
      return null;
    }
  }

  playSynthTone(presetName) {
    if (this.muted) return;
    const notes = SYNTH_PRESETS[presetName];
    if (!notes) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      if (ctx.state === 'suspended') {
        if (!this.unlocked) return;
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      notes.forEach((note) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        const start = now + (note.delay || 0);
        const end = start + note.dur;

        osc.type = note.type || 'sine';
        osc.frequency.setValueAtTime(note.freq, start);

        gainNode.gain.setValueAtTime(0.0001, start);
        gainNode.gain.exponentialRampToValueAtTime(note.gain || 0.08, start + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, end);

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        this.activeOscillators.add(osc);
        osc.onended = () => {
          this.activeOscillators.delete(osc);
          try {
            osc.disconnect();
            gainNode.disconnect();
          } catch {
            // Ya desconectado
          }
        };

        osc.start(start);
        osc.stop(end + 0.02);
      });
    } catch {
      // Fallback silencioso si el contexto de audio está restringido
    }
  }

  stopVoice() {
    this.voiceToken += 1;

    if (this.activeFallbackTimer) {
      clearTimeout(this.activeFallbackTimer);
      this.activeFallbackTimer = null;
    }

    if (this.activeVoiceCancel) {
      const cancel = this.activeVoiceCancel;
      this.activeVoiceCancel = null;
      cancel();
    }

    if (this.activeVoiceAudio) {
      const audio = this.activeVoiceAudio;
      this.activeVoiceAudio = null;
      try {
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // Detención segura
      }
    }

    if (this.currentStatus.status !== 'idle') {
      this.emit({ status: 'idle', label: '', src: '' });
    }
  }

  stopSfx() {
    this.activeSfxAudios.forEach((audio) => {
      try {
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // Ignora errores de detención
      }
    });
    this.activeSfxAudios.clear();

    this.activeOscillators.forEach((osc) => {
      try {
        osc.onended = null;
        osc.stop();
        osc.disconnect();
      } catch {
        // Oscilador ya finalizado
      }
    });
    this.activeOscillators.clear();
  }

  stopAll() {
    this.stopVoice();
    this.stopSfx();
  }

  simulateVoice({ label, src = '', durationMs, token, status = 'simulated' }) {
    const computedDuration = durationMs || Math.min(4400, Math.max(1700, label.length * 44));
    this.emit({ status, label, src });

    return new Promise((resolve) => {
      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        if (this.activeVoiceCancel === cancelFn) {
          this.activeVoiceCancel = null;
        }
        resolve(result);
      };
      const cancelFn = () => finish({ status: 'cancelled' });
      this.activeVoiceCancel = cancelFn;

      this.activeFallbackTimer = window.setTimeout(() => {
        this.activeFallbackTimer = null;
        if (this.voiceToken !== token) {
          finish({ status: 'cancelled' });
          return;
        }
        this.emit({ status: 'idle', label: '', src: '' });
        finish({ status });
      }, computedDuration);
    });
  }

  async playVoice({ src = '', label = 'Reproduciendo audio...', durationMs } = {}) {
    this.stopVoice();
    const token = this.voiceToken;

    if (this.muted) {
      return this.simulateVoice({
        label: `${label} (silenciado)`,
        src,
        durationMs: 1500,
        token,
        status: 'simulated',
      });
    }

    if (!src || appConfig.isDemoMode() || this.missingAssets.has(src)) {
      return this.simulateVoice({ label, src, durationMs, token, status: 'simulated' });
    }

    return new Promise((resolve) => {
      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        if (this.activeVoiceCancel === cancelFn) {
          this.activeVoiceCancel = null;
        }
        resolve(result);
      };
      const cancelFn = () => finish({ status: 'cancelled' });
      this.activeVoiceCancel = cancelFn;

      const audio = new Audio();
      audio.preload = 'auto';
      audio.src = src;
      this.activeVoiceAudio = audio;

      const handleFallback = (reason) => {
        if (settled || this.voiceToken !== token) {
          finish({ status: 'cancelled' });
          return;
        }
        audio.onended = null;
        audio.onerror = null;
        if (reason === 'missing') {
          this.missingAssets.add(src);
        }
        if (this.activeVoiceAudio === audio) {
          this.activeVoiceAudio = null;
        }
        const nextStatus = reason === 'autoplay' ? 'blocked' : 'simulated';
        this.simulateVoice({ label, src, durationMs, token, status: nextStatus }).then(finish);
      };

      audio.onended = () => {
        if (settled || this.voiceToken !== token) {
          finish({ status: 'cancelled' });
          return;
        }
        audio.onended = null;
        audio.onerror = null;
        if (this.activeVoiceAudio === audio) {
          this.activeVoiceAudio = null;
        }
        this.emit({ status: 'idle', label: '', src: '' });
        finish({ status: 'played' });
      };

      audio.onerror = () => handleFallback('missing');

      try {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              if (settled || this.voiceToken !== token) {
                audio.pause();
                finish({ status: 'cancelled' });
                return;
              }
              this.emit({ status: 'playing', label, src });
            })
            .catch((err) => {
              const isAutoplayBlocked = err && err.name === 'NotAllowedError';
              handleFallback(isAutoplayBlocked ? 'autoplay' : 'missing');
            });
        } else {
          this.emit({ status: 'playing', label, src });
        }
      } catch {
        handleFallback('missing');
      }
    });
  }

  playEmotion(emotion, { durationMs = 850 } = {}) {
    if (!emotion) return Promise.resolve({ status: 'ignored' });
    this.playSynthTone('tap');
    return this.playVoice({
      src: emotion.audioPath,
      label: `${emotion.name} · ${emotion.monsterName}`,
      durationMs,
    });
  }

  playSfx(name, customSrc) {
    if (this.muted) return;
    const src = customSrc || ASSETS_CONFIG.audio.sfx[name];

    if (!src || appConfig.isDemoMode() || this.missingAssets.has(src)) {
      this.playSynthTone(name);
      return;
    }

    try {
      const sfx = new Audio(src);
      sfx.volume = 0.72;
      this.activeSfxAudios.add(sfx);

      let fallbackTriggered = false;
      const cleanup = () => {
        sfx.onended = null;
        sfx.onerror = null;
        this.activeSfxAudios.delete(sfx);
      };

      const fallbackToSynth = (markMissing) => {
        if (fallbackTriggered) return;
        fallbackTriggered = true;
        cleanup();
        if (markMissing) this.missingAssets.add(src);
        this.playSynthTone(name);
      };

      sfx.onended = cleanup;
      sfx.onerror = () => fallbackToSynth(true);

      const promise = sfx.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch((err) => {
          const isAutoplayBlocked = err && err.name === 'NotAllowedError';
          fallbackToSynth(!isAutoplayBlocked);
        });
      }
    } catch {
      this.playSynthTone(name);
    }
  }
}

export const audioManager = new AudioManager();
