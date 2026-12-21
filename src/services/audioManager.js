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
  bark: [
    { freq: 440, dur: 0.08, delay: 0, type: 'triangle', gain: 0.09 },
    { freq: 560, dur: 0.09, delay: 0.09, type: 'triangle', gain: 0.09 },
    { freq: 470, dur: 0.08, delay: 0.24, type: 'triangle', gain: 0.08 },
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

const PREFERRED_LOCALES = ['es-pe', 'es-mx', 'es-es'];
const DUCK_VOLUME = 0.18;
const DUCK_DOWN_MS = 160;
const DUCK_UP_MS = 220;

function clampVolume(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 1;
  return Math.max(0, Math.min(1, num));
}

class AudioManager {
  constructor() {
    this.muted = false;
    this.unlocked = false;
    this.voiceToken = 0;
    this.activeVoiceAudio = null;
    this.activeUtterance = null;
    this.activeVoiceCancel = null;
    this.activeSfxAudios = new Set();
    this.activeOscillators = new Set();
    this.activeFallbackTimer = null;
    this.activeVideo = null;
    this.activeVideoBaseVolume = 1;
    this.activeVideoUserMuted = false;
    this.activeDuckTokens = new Set();
    this.volumeFadeRaf = null;
    this.missingAssets = new Set();
    this.preloadedAssets = new Set();
    this.listeners = new Set();
    this.audioCtx = null;
    this.preferredVoice = null;
    this.currentStatus = { status: 'idle', label: '', src: '' };

    this.initSpeechVoices();
  }

  initSpeechVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;

    const pickVoice = () => {
      const voices = synth.getVoices ? synth.getVoices() : [];
      if (!voices.length) return;

      for (const locale of PREFERRED_LOCALES) {
        const match = voices.find((v) => v.lang && v.lang.toLowerCase() === locale);
        if (match) {
          this.preferredVoice = match;
          return;
        }
      }

      const anySpanish = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('es'));
      this.preferredVoice = anySpanish || null;
    };

    pickVoice();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', pickVoice);
    } else if ('onvoiceschanged' in synth) {
      synth.onvoiceschanged = pickVoice;
    }
  }

  hasSpeechSynthesis() {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.SpeechSynthesisUtterance !== 'undefined'
    );
  }

  cancelSpeech() {
    if (!this.hasSpeechSynthesis()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignora restricciones de sintesis de voz
    }
    this.activeUtterance = null;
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
    this.syncActiveVideoVolume({ immediate: true });
  }

  isMuted() {
    return this.muted;
  }

  cancelVolumeFade() {
    if (this.volumeFadeRaf !== null) {
      if (typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this.volumeFadeRaf);
      } else {
        clearTimeout(this.volumeFadeRaf);
      }
      this.volumeFadeRaf = null;
    }
  }

  isVideoDucked() {
    return this.activeDuckTokens.size > 0;
  }

  getTargetVideoVolume() {
    if (this.muted || this.activeVideoUserMuted) return 0;
    const base = this.activeVideoBaseVolume;
    return this.isVideoDucked() ? Math.min(base, DUCK_VOLUME) : base;
  }

  fadeActiveVideoVolume(targetVolume, durationMs = DUCK_UP_MS) {
    this.cancelVolumeFade();
    const video = this.activeVideo;
    if (!video || !video.isConnected) return;

    if (this.muted || this.activeVideoUserMuted) {
      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute('muted', '');
      return;
    }

    const goal = clampVolume(targetVolume);
    video.muted = false;
    video.defaultMuted = false;
    video.removeAttribute('muted');

    const startVol = clampVolume(video.volume);
    if (durationMs <= 0 || Math.abs(goal - startVol) < 0.01 || typeof requestAnimationFrame !== 'function') {
      try {
        video.volume = goal;
      } catch {
        // Dispositivo sin control programatico de volumen
      }
      return;
    }

    const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const step = (now) => {
      if (this.activeVideo !== video || !video.isConnected || this.muted || this.activeVideoUserMuted) {
        this.volumeFadeRaf = null;
        return;
      }
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - (1 - progress) * (1 - progress);
      try {
        video.volume = clampVolume(startVol + (goal - startVol) * eased);
      } catch {
        this.volumeFadeRaf = null;
        return;
      }
      if (progress < 1) {
        this.volumeFadeRaf = requestAnimationFrame(step);
      } else {
        this.volumeFadeRaf = null;
      }
    };

    this.volumeFadeRaf = requestAnimationFrame(step);
  }

  syncActiveVideoVolume({ immediate = false, durationMs } = {}) {
    const video = this.activeVideo;
    if (!video || !video.isConnected) return;

    if (this.muted || this.activeVideoUserMuted) {
      this.cancelVolumeFade();
      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute('muted', '');
      return;
    }

    const target = this.getTargetVideoVolume();
    const fadeMs = immediate ? 0 : (durationMs ?? (this.isVideoDucked() ? DUCK_DOWN_MS : DUCK_UP_MS));
    this.fadeActiveVideoVolume(target, fadeMs);
  }

  registerActiveVideo(videoEl, { baseVolume = 1, userMuted = false } = {}) {
    this.cancelVolumeFade();
    this.activeVideo = videoEl || null;
    this.activeVideoBaseVolume = clampVolume(baseVolume);
    this.activeVideoUserMuted = Boolean(userMuted);
    this.syncActiveVideoVolume({ immediate: true });
  }

  unregisterActiveVideo(videoEl = null) {
    if (videoEl && this.activeVideo !== videoEl) return;
    this.cancelVolumeFade();
    this.activeVideo = null;
    this.activeVideoUserMuted = false;
  }

  setActiveVideoBaseVolume(volume) {
    this.activeVideoBaseVolume = clampVolume(volume);
    this.syncActiveVideoVolume({ durationMs: DUCK_DOWN_MS });
  }

  setActiveVideoUserMuted(userMuted) {
    this.activeVideoUserMuted = Boolean(userMuted);
    this.syncActiveVideoVolume({ immediate: this.activeVideoUserMuted, durationMs: DUCK_DOWN_MS });
  }

  acquireDuck(token) {
    if (token === undefined || token === null) return;
    const wasDucked = this.isVideoDucked();
    this.activeDuckTokens.add(token);
    if (!wasDucked) {
      this.syncActiveVideoVolume({ durationMs: DUCK_DOWN_MS });
    }
  }

  releaseDuck(token) {
    if (token === undefined || token === null) return;
    if (!this.activeDuckTokens.delete(token)) return;
    if (!this.isVideoDucked()) {
      this.syncActiveVideoVolume({ durationMs: DUCK_UP_MS });
    }
  }

  clearAllDucks({ preserveToken = null } = {}) {
    const hadAny = this.activeDuckTokens.size > 0;
    if (preserveToken !== null && this.activeDuckTokens.has(preserveToken)) {
      this.activeDuckTokens.clear();
      this.activeDuckTokens.add(preserveToken);
      return;
    }
    this.activeDuckTokens.clear();
    if (hadAny) {
      this.syncActiveVideoVolume({ durationMs: DUCK_UP_MS });
    }
  }

  resetAssetCache() {
    this.missingAssets.clear();
    this.preloadedAssets.clear();
  }

  preloadAudio(srcList = [], { eager = false } = {}) {
    if (!eager || typeof window === 'undefined') return;
    if (!Array.isArray(srcList)) return;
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
      // Fallback silencioso
    }
  }

  stopVoice({ preserveDuckToken = null } = {}) {
    this.voiceToken += 1;

    if (this.activeFallbackTimer) {
      clearTimeout(this.activeFallbackTimer);
      this.activeFallbackTimer = null;
    }

    this.cancelSpeech();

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
        // Detencion segura
      }
    }

    this.clearAllDucks({ preserveToken: preserveDuckToken });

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
        // Ignora errores de detencion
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
    this.releaseDuck(token);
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

  speakWithTTS({ label, src = '', durationMs, token }) {
    if (!this.hasSpeechSynthesis() || !label) {
      return this.simulateVoice({ label, src, durationMs, token, status: 'simulated' });
    }

    return new Promise((resolve) => {
      let settled = false;
      let started = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        if (this.activeFallbackTimer) {
          clearTimeout(this.activeFallbackTimer);
          this.activeFallbackTimer = null;
        }
        if (this.activeVoiceCancel === cancelFn) {
          this.activeVoiceCancel = null;
        }
        this.activeUtterance = null;
        this.releaseDuck(token);
        resolve(result);
      };
      const cancelFn = () => finish({ status: 'cancelled' });
      this.activeVoiceCancel = cancelFn;

      try {
        const synth = window.speechSynthesis;
        synth.cancel();

        const utterance = new window.SpeechSynthesisUtterance(label);
        if (!this.preferredVoice) {
          this.initSpeechVoices();
        }
        if (this.preferredVoice) {
          utterance.voice = this.preferredVoice;
          utterance.lang = this.preferredVoice.lang;
        } else {
          utterance.lang = 'es-PE';
        }
        utterance.rate = appConfig.getSpeechRate();
        utterance.pitch = 1.08;
        utterance.volume = 1;
        this.activeUtterance = utterance;

        utterance.onstart = () => {
          if (settled || this.voiceToken !== token) return;
          started = true;
          this.emit({ status: 'playing', label, src });
        };

        utterance.onend = () => {
          if (settled || this.voiceToken !== token) {
            finish({ status: 'cancelled' });
            return;
          }
          this.emit({ status: 'idle', label: '', src: '' });
          finish({ status: 'tts' });
        };

        utterance.onerror = (event) => {
          if (settled || this.voiceToken !== token) {
            finish({ status: 'cancelled' });
            return;
          }
          const errCode = event && event.error;
          if (errCode === 'canceled' || errCode === 'interrupted') {
            finish({ status: 'cancelled' });
            return;
          }
          const nextStatus = errCode === 'not-allowed' ? 'blocked' : 'simulated';
          this.activeVoiceCancel = null;
          this.activeUtterance = null;
          if (this.activeFallbackTimer) {
            clearTimeout(this.activeFallbackTimer);
            this.activeFallbackTimer = null;
          }
          settled = true;
          this.simulateVoice({ label, src, durationMs, token, status: nextStatus }).then(resolve);
        };

        this.emit({ status: 'playing', label, src });
        synth.speak(utterance);

        // Resguardo por si un navegador movil no dispara onend
        const maxWait = Math.max(4500, label.length * 110 + 1800);
        this.activeFallbackTimer = window.setTimeout(() => {
          this.activeFallbackTimer = null;
          if (settled || this.voiceToken !== token) return;
          if (!started && synth.paused) {
            try {
              synth.resume();
            } catch {
              // Ignora
            }
          }
          this.emit({ status: 'idle', label: '', src: '' });
          finish({ status: 'tts' });
        }, maxWait);
      } catch {
        this.activeVoiceCancel = null;
        settled = true;
        this.simulateVoice({ label, src, durationMs, token, status: 'simulated' }).then(resolve);
      }
    });
  }

  async playVoice({ src = '', label = 'Reproduciendo audio...', durationMs } = {}) {
    try {
      const nextToken = this.voiceToken + 1;
      const shouldDuck = !this.muted;
      if (shouldDuck) {
        this.acquireDuck(nextToken);
      }
      this.stopVoice({ preserveDuckToken: shouldDuck ? nextToken : null });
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

      if (!src || this.missingAssets.has(src)) {
        return this.speakWithTTS({ label, src, durationMs, token });
      }

      return await new Promise((resolve) => {
        let settled = false;
        const finish = (result) => {
          if (settled) return;
          settled = true;
          if (this.activeVoiceCancel === cancelFn) {
            this.activeVoiceCancel = null;
          }
          this.releaseDuck(token);
          resolve(result);
        };
        const cancelFn = () => finish({ status: 'cancelled' });
        this.activeVoiceCancel = cancelFn;

        const audio = new Audio();
        audio.preload = 'auto';
        audio.playbackRate = appConfig.getVoiceSpeed() === 'slow' ? 0.88 : 1;
        if ('preservesPitch' in audio) {
          audio.preservesPitch = true;
        }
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
          settled = true;
          if (this.activeVoiceCancel === cancelFn) {
            this.activeVoiceCancel = null;
          }
          if (reason === 'autoplay') {
            this.simulateVoice({ label, src, durationMs, token, status: 'blocked' }).then(resolve);
            return;
          }
          this.speakWithTTS({ label, src, durationMs, token }).then(resolve);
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
    } catch {
      this.clearAllDucks();
      return { status: 'error' };
    }
  }

  playEmotion(emotion, { durationMs = 850 } = {}) {
    if (!emotion) return Promise.resolve({ status: 'ignored' });
    this.playSynthTone('tap');
    return this.playVoice({
      src: emotion.audioPath,
      label: emotion.name,
      durationMs,
    });
  }

  playSfx(name, customSrc) {
    if (this.muted) return;
    const src = customSrc || ASSETS_CONFIG.audio.sfx[name];

    if (!src || this.missingAssets.has(src)) {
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
