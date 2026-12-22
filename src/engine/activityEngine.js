import { getEmotionById } from '../data/emotions.js';
import { appConfig } from '../data/appConfig.js';
import { ASSETS_CONFIG } from '../data/assetsConfig.js';
import { audioManager } from '../services/audioManager.js';
import { hydrateImageSlot, isIntroVideoSrc, mountVideoSlot } from '../services/mediaLoader.js';
import { sessionState } from '../state/sessionState.js';
import { createEmotionBar } from '../components/emotionBar.js';
import { renderMonsterVisual } from '../components/monsterIllustrations.js';
import { renderActivitySceneSvg } from '../components/sceneIllustrations.js';
import { uiIcon } from '../components/uiIcons.js';
import { bindSafeTap } from '../utils/touchGuard.js';

const specialMechanicsRegistry = new Map();

export class ActivityEngine {
  static registerSpecialMechanic(type, handler) {
    if (!type || !handler) return;
    specialMechanicsRegistry.set(type, handler);
  }

  constructor({ activity, container, onReturnToMap, onNextActivity, onRevealEmotion }) {
    this.activity = activity;
    this.zone = getEmotionById(activity.zoneId);
    this.container = container;
    this.onReturnToMap = onReturnToMap;
    this.onNextActivity = onNextActivity;
    this.onRevealEmotion = onRevealEmotion;

    this.phase = 'intro';
    this.stageIndex = 0;
    this.attempts = 0;
    this.destroyed = false;
    this.introVideoCompleted = false;
    this.sceneMeta = {};
    this.emotionBar = null;
    this.activeMechanic = null;
    this.videoCleanup = null;
    this.activeVideoEl = null;
    this.activeVideoIsIntro = false;
    this.videoSoundBtn = null;
    this.hasLoadedVideo = false;
    this.effectTimer = null;
    this.isCtaAttentionActive = false;
    this.ctaAttentionToken = 0;
    this.ctaFallbackTimer = null;
  }

  getCurrentStage() {
    if (!Array.isArray(this.activity.stages) || this.activity.stages.length === 0) {
      return null;
    }
    return this.activity.stages[this.stageIndex] || this.activity.stages[0];
  }

  getInitialPhase() {
    return this.activity.skipIntroPhase ? 'development' : 'intro';
  }

  mount() {
    this.setPhase(this.getInitialPhase());
  }

  restart() {
    if (this.destroyed) return;
    this.stageIndex = 0;
    this.attempts = 0;
    this.introVideoCompleted = false;
    this.sceneMeta = {};
    this.setPhase(this.getInitialPhase());
  }

  resolveSceneVideoConfig() {
    if (this.phase === 'intro') {
      const introSrc = this.activity.scene.introVideoPath || '';
      const mainSrc = this.activity.scene.videoPath || '';
      if (introSrc && !this.introVideoCompleted) {
        return {
          src: introSrc,
          isIntro: true,
          loop: false,
          nextMainSrc: mainSrc,
        };
      }
      if (mainSrc) {
        if (this.activity.videoFirstIntro) {
          return {
            src: mainSrc,
            isIntro: true,
            loop: false,
            nextMainSrc: '',
            advanceOnEnd: true,
          };
        }
        const introByName = isIntroVideoSrc(mainSrc);
        return {
          src: mainSrc,
          isIntro: introByName,
          loop: !introByName,
          nextMainSrc: '',
          advanceOnEnd: false,
        };
      }
      return { src: '', isIntro: false, loop: false, nextMainSrc: '', advanceOnEnd: false };
    }

    if (this.phase === 'development' || this.phase === 'validated') {
      const stage = this.getCurrentStage();
      const stageVideo = stage && stage.videoPath ? stage.videoPath : '';
      const mainVideo = stageVideo || this.activity.scene.videoPath || '';
      if (!mainVideo) {
        return { src: '', isIntro: false, loop: false, nextMainSrc: '' };
      }
      const introByName = isIntroVideoSrc(mainVideo);
      return {
        src: mainVideo,
        isIntro: introByName,
        loop: !introByName,
        nextMainSrc: '',
      };
    }

    return { src: '', isIntro: false, loop: false, nextMainSrc: '' };
  }

  setPhase(nextPhase) {
    if (this.destroyed) return;
    this.cleanupSubcomponents();
    this.phase = nextPhase;

    try {
      if (nextPhase === 'intro') {
        if (typeof this.onRevealEmotion === 'function') this.onRevealEmotion(false);
        this.stageIndex = 0;
        this.sceneMeta = {};
        const videoCfg = this.resolveSceneVideoConfig();
        const deferForIntroVideo = Boolean(
          this.activity.videoFirstIntro || (videoCfg.isIntro && videoCfg.src && !audioManager.isMuted())
        );
        this.renderIntroPhase();
        if (!deferForIntroVideo) {
          if (appConfig.isAutoReadEnabled()) {
            this.playIntroAudio();
          } else {
            this.trackCtaVoice(null, { expectedPhase: 'intro' });
          }
        }
      } else if (nextPhase === 'development') {
        if (typeof this.onRevealEmotion === 'function') this.onRevealEmotion(false);
        this.introVideoCompleted = true;
        this.sceneMeta = {
          ...this.sceneMeta,
          stageIndex: this.stageIndex,
          stageValidated: false,
        };
        this.renderDevelopmentPhase();
        if (appConfig.isAutoReadEnabled()) {
          this.playQuestionAudio({ isAutoEntry: true });
        }
      } else if (nextPhase === 'closing') {
        if (typeof this.onRevealEmotion === 'function') this.onRevealEmotion(true);
        this.renderClosingPhase();
        if (appConfig.isAutoReadEnabled()) {
          this.playClosingAudio();
        } else {
          this.trackCtaVoice(null, { expectedPhase: 'closing' });
        }
      }
    } catch (err) {
      console.error('[EMOPI] Error al renderizar fase de actividad:', err);
      this.renderErrorFallback();
    }
  }

  renderErrorFallback() {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="activity-stage">
        <section class="closing-stage" role="alert">
          <div class="closing-body">
            <h2>No pudimos mostrar esta actividad</h2>
            <p>Intenta cargarla otra vez o regresa al mapa para elegir otra aventura.</p>
          </div>
          <div class="closing-actions">
            <button type="button" class="btn btn-primary btn-block" data-action="retry-render">
              ${uiIcon('repeat')}
              <span>Reintentar</span>
            </button>
            <button type="button" class="btn btn-secondary btn-block" data-action="fallback-map">
              ${uiIcon('map')}
              <span>Mapa</span>
            </button>
          </div>
        </section>
      </div>
    `;
    bindSafeTap(this.container.querySelector('[data-action="retry-render"]'), () => {
      audioManager.playSfx('tap');
      this.restart();
    });
    bindSafeTap(this.container.querySelector('[data-action="fallback-map"]'), () => {
      audioManager.playSfx('tap');
      if (typeof this.onReturnToMap === 'function') {
        this.onReturnToMap();
      }
    });
  }

  updateSceneMeta(partialMeta) {
    this.sceneMeta = { ...this.sceneMeta, ...partialMeta };
    this.refreshSceneCanvas();
  }

  getPrimaryCtaButton() {
    if (!this.container) return null;
    if (this.phase === 'intro') {
      return this.container.querySelector('[data-action="go-development"]');
    }
    if (this.phase === 'validated') {
      return (
        this.container.querySelector('[data-action="next-stage"]') ||
        this.container.querySelector('[data-action="go-closing"]')
      );
    }
    if (this.phase === 'closing') {
      return (
        this.container.querySelector('[data-action="continue-next"]') ||
        this.container.querySelector('[data-action="finish-to-map"]')
      );
    }
    return null;
  }

  setCtaAttention(active) {
    this.isCtaAttentionActive = Boolean(active);
    if (!this.container) return;
    this.container
      .querySelectorAll('.cta-attention-ready')
      .forEach((btn) => btn.classList.remove('cta-attention-ready'));
    if (this.isCtaAttentionActive) {
      const ctaBtn = this.getPrimaryCtaButton();
      if (ctaBtn && !ctaBtn.disabled) {
        ctaBtn.classList.add('cta-attention-ready');
      }
    }
  }

  resetCtaAttention() {
    this.ctaAttentionToken += 1;
    if (this.ctaFallbackTimer) {
      clearTimeout(this.ctaFallbackTimer);
      this.ctaFallbackTimer = null;
    }
    this.setCtaAttention(false);
  }

  trackCtaVoice(voicePromise, { expectedPhase = this.phase } = {}) {
    this.resetCtaAttention();
    const token = this.ctaAttentionToken;

    const activateIfCurrent = (result) => {
      if (this.destroyed || token !== this.ctaAttentionToken || this.phase !== expectedPhase) {
        return;
      }
      if (result && result.status === 'cancelled') return;
      this.setCtaAttention(true);
    };

    if (!voicePromise || typeof voicePromise.then !== 'function') {
      this.ctaFallbackTimer = window.setTimeout(() => {
        this.ctaFallbackTimer = null;
        activateIfCurrent({ status: 'fallback' });
      }, 900);
      return;
    }

    voicePromise
      .then(activateIfCurrent)
      .catch(() => {
        this.ctaFallbackTimer = window.setTimeout(() => {
          this.ctaFallbackTimer = null;
          activateIfCurrent({ status: 'fallback' });
        }, 700);
      });
  }

  clearFeedback() {
    const slot = this.container.querySelector('[data-feedback-slot]');
    if (slot) slot.innerHTML = '';
  }

  triggerSceneEffect(className, durationMs = 750) {
    const canvas = this.container.querySelector('[data-scene-canvas]');
    if (!canvas) return;
    if (this.effectTimer) clearTimeout(this.effectTimer);
    canvas.classList.remove(className);
    void canvas.offsetWidth;
    canvas.classList.add(className);
    this.effectTimer = window.setTimeout(() => {
      canvas.classList.remove(className);
      this.effectTimer = null;
    }, durationMs);
  }

  renderPhaseStepper() {
    const isIntro = this.phase === 'intro';
    const isDev = this.phase === 'development' || this.phase === 'validated';
    const isClosing = this.phase === 'closing';

    if (this.activity.skipIntroPhase && Array.isArray(this.activity.stages) && this.activity.stages.length > 0) {
      const stagePills = this.activity.stages
        .map((s, idx) => {
          const done = isClosing || idx < this.stageIndex || (idx === this.stageIndex && this.phase === 'validated');
          const active = !isClosing && idx === this.stageIndex && this.phase === 'development';
          const cls = active ? 'is-active' : done ? 'is-done' : '';
          return `<span class="phase-pill ${cls}">M${idx + 1}</span>`;
        })
        .join('');

      return `
        <div class="phase-stepper" aria-label="Momentos de la actividad">
          ${stagePills}
          <span class="phase-pill ${isClosing ? 'is-active' : ''}">Cierre</span>
        </div>
      `;
    }

    return `
      <div class="phase-stepper" aria-label="Etapas de la actividad">
        <span class="phase-pill ${isIntro ? 'is-active' : 'is-done'}">1. Inicio</span>
        <span class="phase-pill ${isDev ? 'is-active' : isClosing ? 'is-done' : ''}">2. Desarrollo</span>
        <span class="phase-pill ${isClosing ? 'is-active' : ''}">3. Cierre</span>
      </div>
    `;
  }

  buildSceneCanvasContent({ showValidatedBadge = false } = {}) {
    const stage = this.phase !== 'intro' ? this.getCurrentStage() : null;
    let svg = '';
    try {
      svg = renderActivitySceneSvg({
        activity: this.activity,
        phase: this.phase,
        zoneColor: this.zone ? this.zone.color : '#FFD43B',
        sceneMeta: this.sceneMeta,
      });
    } catch (err) {
      console.error('[EMOPI] Error en escena SVG:', err);
      svg = `<div class="scene-svg-fallback">${this.activity.title}</div>`;
    }

    const activeSoundCue = stage ? stage.soundCue : this.activity.scene.soundCue;
    const activeValidatedBadge = stage
      ? stage.validatedBadge
      : this.activity.scene.validatedBadge;

    const soundBurst =
      !showValidatedBadge && activeSoundCue
        ? `<span class="scene-sound-burst">${activeSoundCue}</span>`
        : '';

    const validatedBadge =
      showValidatedBadge && activeValidatedBadge
        ? `<span class="scene-state-badge">${activeValidatedBadge}</span>`
        : '';

    return `
      <div class="scene-visual-media" data-scene-media>
        ${svg}
      </div>
      ${soundBurst}
      ${validatedBadge}
    `;
  }

  cleanupVideoPlayer() {
    if (this.activeVideoEl) {
      audioManager.unregisterActiveVideo(this.activeVideoEl);
    }
    if (this.videoCleanup) {
      this.videoCleanup();
      this.videoCleanup = null;
    }
    this.activeVideoEl = null;
    this.activeVideoIsIntro = false;
    this.videoSoundBtn = null;
    this.hasLoadedVideo = false;
    const canvasEl = this.container.querySelector('[data-scene-canvas]');
    if (canvasEl) {
      canvasEl.querySelectorAll('[data-video-overlay]').forEach((el) => el.remove());
    }
  }

  syncVideoSoundButton() {
    if (!this.videoSoundBtn || !this.activeVideoEl) return;
    const isMuted = this.activeVideoEl.muted || audioManager.isMuted();
    this.videoSoundBtn.innerHTML = uiIcon(isMuted ? 'volumeOff' : 'volumeOn', '', 16);
    this.videoSoundBtn.setAttribute(
      'aria-label',
      isMuted ? 'Activar sonido del video' : 'Silenciar video'
    );
    this.videoSoundBtn.classList.toggle('is-unmuted', !isMuted);
  }

  mountVideoOverlay({ canvasEl, video, isIntro, hasMainAfterIntro }) {
    if (!canvasEl || !video) return;
    canvasEl.querySelectorAll('[data-video-overlay]').forEach((el) => el.remove());

    if (isIntro && hasMainAfterIntro) {
      const badge = document.createElement('span');
      badge.className = 'video-mode-badge';
      badge.setAttribute('data-video-overlay', '');
      badge.textContent = 'Introducción';
      canvasEl.appendChild(badge);
    }

    const actions = document.createElement('div');
    actions.className = 'video-overlay-actions';
    actions.setAttribute('data-video-overlay', '');

    const soundBtn = document.createElement('button');
    soundBtn.type = 'button';
    soundBtn.className = 'video-ctrl-btn';
    this.videoSoundBtn = soundBtn;
    this.syncVideoSoundButton();

    bindSafeTap(
      soundBtn,
      () => {
        if (!this.activeVideoEl || this.destroyed) return;
        const currentlyMuted = this.activeVideoEl.muted || audioManager.isMuted();
        if (currentlyMuted && audioManager.isMuted()) {
          if (!sessionState.getState().soundEnabled) {
            sessionState.toggleSound();
          }
          audioManager.setMuted(false);
        }
        const nextUserMuted = !currentlyMuted;
        audioManager.setActiveVideoUserMuted(nextUserMuted);
        if (!nextUserMuted) {
          this.activeVideoEl.play().catch(() => {});
        }
        this.syncVideoSoundButton();
      },
      { cooldownMs: 180 }
    );
    actions.appendChild(soundBtn);

    if (isIntro && hasMainAfterIntro) {
      const skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.className = 'video-skip-btn';
      skipBtn.setAttribute('data-action', 'skip-intro-video');
      skipBtn.innerHTML = `<span>Saltar</span>${uiIcon('arrowRight', '', 14)}`;
      bindSafeTap(
        skipBtn,
        () => {
          audioManager.playSfx('tap');
          this.finishIntroVideo({ fromSkip: true });
        },
        { cooldownMs: 220 }
      );
      actions.appendChild(skipBtn);
    }

    canvasEl.appendChild(actions);
  }

  finishIntroVideo({ fromSkip = false, fromFallback = false } = {}) {
    if (this.destroyed || this.introVideoCompleted) return;
    this.introVideoCompleted = true;
    this.cleanupVideoPlayer();

    const assetHintEl = this.container.querySelector('[data-scene-asset-hint]');
    if (assetHintEl && this.activity.scene.videoPath) {
      assetHintEl.textContent = this.activity.scene.videoPath;
    }

    this.hydrateSceneMedia();

    if (this.phase === 'intro') {
      if (appConfig.isAutoReadEnabled() && (fromSkip || fromFallback || !audioManager.isMuted())) {
        this.playIntroAudio();
      } else {
        this.trackCtaVoice(null, { expectedPhase: 'intro' });
      }
    }
  }

  hydrateSceneMedia() {
    const videoCfg = this.resolveSceneVideoConfig();
    const hasInteractiveSvgHotspots =
      this.phase === 'development' &&
      !videoCfg.src &&
      (this.activity.id === 6 || this.activity.id === 11 || this.activity.id === 12);
    if (hasInteractiveSvgHotspots) return;

    const mediaEl = this.container.querySelector('[data-scene-media]');
    const canvasEl = this.container.querySelector('[data-scene-canvas]');
    const zoneEl = this.container.querySelector('.scene-zone');
    if (!mediaEl) return;

    if (videoCfg.src) {
      this.cleanupVideoPlayer();
      const shouldStartMuted = audioManager.isMuted();
      const hasMainAfterIntro = Boolean(videoCfg.isIntro && videoCfg.nextMainSrc);

      this.videoCleanup = mountVideoSlot({
        container: mediaEl,
        src: videoCfg.src,
        autoPlay: true,
        loopScene: videoCfg.loop,
        isIntroVideo: videoCfg.isIntro,
        muted: shouldStartMuted,
        showNativeControls: false,
        onVideoPlay: () => {
          this.syncVideoSoundButton();
        },
        onAutoplayMuted: () => {
          audioManager.setActiveVideoUserMuted(true);
          this.syncVideoSoundButton();
        },
        onVideoEnded: () => {
          if (videoCfg.advanceOnEnd && this.phase === 'intro') {
            this.setPhase('development');
            return;
          }
          if (videoCfg.isIntro && videoCfg.nextMainSrc) {
            this.finishIntroVideo();
          }
        },
        onReady: (video) => {
          this.hasLoadedVideo = true;
          this.activeVideoEl = video;
          this.activeVideoIsIntro = videoCfg.isIntro;
          audioManager.registerActiveVideo(video, {
            baseVolume: 1,
            userMuted: false,
          });
          if (canvasEl) canvasEl.classList.add('has-real-video');
          if (zoneEl) zoneEl.classList.add('has-real-video');

          this.mountVideoOverlay({
            canvasEl,
            video,
            isIntro: videoCfg.isIntro,
            hasMainAfterIntro,
          });
        },
        onFallback: () => {
          this.hasLoadedVideo = false;
          this.activeVideoEl = null;
          this.activeVideoIsIntro = false;
          if (videoCfg.isIntro && videoCfg.nextMainSrc) {
            this.finishIntroVideo({ fromFallback: true });
            return;
          }
          if (canvasEl) canvasEl.classList.remove('has-real-video');
          if (zoneEl) zoneEl.classList.remove('has-real-video');
          if (this.activity.scene.imagePath) {
            hydrateImageSlot(mediaEl, this.activity.scene.imagePath, this.activity.title);
          }
          if (this.phase === 'intro' && videoCfg.isIntro) {
            if (this.activity.videoFirstIntro) {
              this.trackCtaVoice(null, { expectedPhase: 'intro' });
            } else {
              this.playIntroAudio();
            }
          }
        },
      });
      return;
    }

    if (this.activity.scene.imagePath) {
      hydrateImageSlot(mediaEl, this.activity.scene.imagePath, this.activity.title);
    }
  }

  bindSceneHotspots() {
    const canvas = this.container.querySelector('[data-scene-canvas]');
    if (!canvas) return;
    canvas.querySelectorAll('[data-scene-hotspot]').forEach((hotspotEl) => {
      const trigger = () => {
        if (this.phase !== 'development') return;
        const id = hotspotEl.getAttribute('data-scene-hotspot');
        if (
          id &&
          this.activeMechanic &&
          typeof this.activeMechanic.onSceneHotspotTap === 'function'
        ) {
          this.activeMechanic.onSceneHotspotTap(id, {
            engine: this,
            audioManager,
          });
        }
      };

      bindSafeTap(hotspotEl, trigger, { cooldownMs: 180 });
      hotspotEl.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          trigger();
        }
      });
    });
  }

  refreshSceneCanvas() {
    const canvas = this.container.querySelector('[data-scene-canvas]');
    if (!canvas) return;
    const isStageValidated = Boolean(this.sceneMeta.stageValidated);
    const showValidated = this.phase === 'validated' || isStageValidated;

    if (this.hasLoadedVideo) {
      const existingBadge = canvas.querySelector('.scene-state-badge');
      const stage = this.phase !== 'intro' ? this.getCurrentStage() : null;
      const activeValidatedBadge = stage
        ? stage.validatedBadge
        : this.activity.scene.validatedBadge;

      if (showValidated && activeValidatedBadge && !existingBadge) {
        const badge = document.createElement('span');
        badge.className = 'scene-state-badge';
        badge.textContent = activeValidatedBadge;
        canvas.appendChild(badge);
      }
      return;
    }

    this.cleanupVideoPlayer();
    canvas.innerHTML = this.buildSceneCanvasContent({
      showValidatedBadge: showValidated,
    });
    this.hydrateSceneMedia();
    this.bindSceneHotspots();
  }

  renderSceneZone() {
    const stage = this.phase !== 'intro' ? this.getCurrentStage() : null;
    const isAngerTint =
      this.activity.introEffect === 'anger-tint' && this.phase !== 'validated';

    const metaLabel = stage ? stage.label : this.activity.perspectiveLabel;
    const videoCfg = this.resolveSceneVideoConfig();
    const assetHint = videoCfg.src || this.activity.scene.videoPath || this.activity.scene.imagePath;

    return `
      <section class="scene-zone ${isAngerTint ? 'is-anger-tinted' : ''}" aria-label="Escena de la actividad">
        <div class="scene-zone__meta">
          <span class="perspective-pill">${metaLabel}</span>
          <span class="asset-placeholder-tag" data-scene-asset-hint>${assetHint}</span>
        </div>

        <div class="scene-canvas" data-scene-canvas>
          ${this.buildSceneCanvasContent({ showValidatedBadge: this.phase === 'validated' })}
        </div>
      </section>
    `;
  }

  renderIntroEmotionPreview({ hasCompactSiblings = false } = {}) {
    const mode = this.activity.emotionPreviewMode || 'full';
    if (mode === 'hidden') return '';

    const isSilhouette = mode === 'silhouette';
    const compactClass = hasCompactSiblings ? 'intro-emotion-preview--compact' : '';
    const modeClass = isSilhouette ? 'intro-emotion-preview--silhouette' : 'intro-emotion-preview--full';
    const labelText = isSilhouette ? '¿Qué emoción será?' : '';
    const altText = isSilhouette
      ? 'Silueta de la emoción por descubrir'
      : this.zone
        ? this.zone.name
        : this.activity.emotionTarget;

    return `
      <div class="intro-emotion-preview ${modeClass} ${compactClass}" data-intro-emotion-preview>
        <button
          type="button"
          class="intro-emotion-stage"
          data-action="tap-preview-monster"
          aria-label="${isSilhouette ? 'Silueta misteriosa de la emoción' : `Monstruo de ${altText}`}"
        >
          <span class="intro-emotion-aura" aria-hidden="true"></span>
          <span class="intro-emotion-art">
            ${renderMonsterVisual(this.activity.emotionTarget, altText)}
          </span>
        </button>
        ${labelText ? `<span class="intro-emotion-caption">${labelText}</span>` : ''}
      </div>
    `;
  }

  renderIntroPhase() {
    const hasPictos = Array.isArray(this.activity.rhymePictos);
    const hasReactions = Array.isArray(this.activity.introReactions);
    const pictoClass =
      hasPictos && this.activity.rhymePictos.length >= 4
        ? 'rhyme-pictos rhyme-pictos--4'
        : 'rhyme-pictos';

    const pictos = hasPictos
      ? `
        <div class="${pictoClass}" aria-label="Pictogramas de gestos">
          ${this.activity.rhymePictos
            .map((item) => {
              const label = typeof item === 'string' ? item : item.label;
              const gestureSrc = typeof item === 'object' && item ? item.gestureSrc : '';
              const iconName = typeof item === 'object' && item ? item.icon : '';
              const visual = gestureSrc
                ? `<span class="rhyme-picto-art" aria-hidden="true"><img class="gesture-img" src="${gestureSrc}" alt="" draggable="false" decoding="async" /></span>`
                : iconName
                  ? `<span class="rhyme-picto-art rhyme-picto-art--icon" aria-hidden="true">${uiIcon(iconName, '', 18)}</span>`
                  : '';
              return `
                <button type="button" class="rhyme-picto-chip" data-picto-chip>
                  ${visual}
                  <span class="rhyme-picto-label">${label}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      `
      : '';

    const reactions = hasReactions
      ? `
        <div class="reaction-chips" aria-label="Reacciones de rechazo">
          ${this.activity.introReactions
            .map(
              (item) => `
                <button type="button" class="reaction-chip" data-reaction-id="${item.id}">
                  ${item.label}
                </button>
              `
            )
            .join('')}
        </div>
      `
      : '';

    const emotionPreview = this.renderIntroEmotionPreview({
      hasCompactSiblings: hasPictos || hasReactions,
    });

    const showIntroSpeaker = !this.activity.videoFirstIntro;

    this.container.innerHTML = `
      <div class="activity-stage activity-stage--intro">
        ${this.renderPhaseStepper()}
        ${this.renderSceneZone()}

        <section class="prompt-zone ${emotionPreview ? 'prompt-zone--with-preview' : ''}">
          <div class="prompt-row">
            <div class="prompt-copy">
              <p class="prompt-story">${this.activity.introText}</p>
            </div>
            ${
              showIntroSpeaker
                ? `<button type="button" class="btn-icon" data-action="replay-intro" aria-label="Escuchar historia">
                    ${uiIcon('volumeOn', '', 18)}
                  </button>`
                : ''
            }
          </div>
          ${pictos}
          ${reactions}
          ${emotionPreview}
          <button type="button" class="btn btn-primary btn-block" data-action="go-development">
            <span>${this.activity.introActionLabel || 'Responder ahora'}</span>
            ${uiIcon('arrowRight')}
          </button>
        </section>
      </div>
    `;

    this.hydrateSceneMedia();

    if (this.activity.introEffect === 'storm-shake') {
      this.triggerSceneEffect('is-storm-shaking', 950);
    }

    if (hasPictos) {
      this.container.querySelectorAll('[data-picto-chip]').forEach((chip) => {
        bindSafeTap(
          chip,
          () => {
            audioManager.playSfx('tap');
            chip.classList.remove('is-tapped-gesture');
            void chip.offsetWidth;
            chip.classList.add('is-tapped-gesture');
            window.setTimeout(() => {
              if (!this.destroyed && chip.isConnected) {
                chip.classList.remove('is-tapped-gesture');
              }
            }, 380);
          },
          { cooldownMs: 140 }
        );
      });
    }

    if (Array.isArray(this.activity.introReactions)) {
      this.container.querySelectorAll('[data-reaction-id]').forEach((chip) => {
        bindSafeTap(
          chip,
          () => {
            const reaction = this.activity.introReactions.find(
              (r) => r.id === chip.dataset.reactionId
            );
            if (!reaction) return;
            this.container
              .querySelectorAll('.reaction-chip')
              .forEach((el) => el.classList.remove('is-active'));
            chip.classList.add('is-active');
            audioManager.playSfx('yuck');
            this.updateSceneMeta({ recoilActive: true });
            this.triggerSceneEffect('is-recoiling', 550);
            this.trackCtaVoice(
              audioManager.playVoice({
                src: reaction.src,
                label: reaction.label,
                durationMs: 1400,
              }),
              { expectedPhase: 'intro' }
            );
          },
          { cooldownMs: 160 }
        );
      });
    }

    const previewBtn = this.container.querySelector('[data-action="tap-preview-monster"]');
    if (previewBtn) {
      bindSafeTap(
        previewBtn,
        () => {
          audioManager.playSfx('tap');
          previewBtn.classList.remove('is-tapped');
          void previewBtn.offsetWidth;
          previewBtn.classList.add('is-tapped');
          window.setTimeout(() => {
            if (!this.destroyed && previewBtn.isConnected) {
              previewBtn.classList.remove('is-tapped');
            }
          }, 480);
        },
        { cooldownMs: 180 }
      );
    }

    const replayIntroBtn = this.container.querySelector('[data-action="replay-intro"]');
    if (replayIntroBtn) {
      bindSafeTap(replayIntroBtn, () => {
        audioManager.playSfx('tap');
        if (this.activity.introEffect === 'storm-shake') {
          this.triggerSceneEffect('is-storm-shaking', 950);
        }
        this.playIntroAudio();
      });
    }

    bindSafeTap(this.container.querySelector('[data-action="go-development"]'), () => {
      audioManager.playSfx('tap');
      this.setPhase('development');
    });
  }

  scrollDevContentToBottom() {
    const devScroll = this.container.querySelector('[data-dev-scroll]');
    if (!devScroll) return;
    requestAnimationFrame(() => {
      if (this.destroyed || !devScroll.isConnected) return;
      if (typeof devScroll.scrollTo === 'function') {
        devScroll.scrollTo({ top: devScroll.scrollHeight, behavior: 'smooth' });
      } else {
        devScroll.scrollTop = devScroll.scrollHeight;
      }
    });
  }

  renderDevelopmentPhase() {
    const stage = this.getCurrentStage();
    const activeQuestion = stage ? stage.question : this.activity.question;
    const stageStory = stage ? `<p class="prompt-story">${stage.story}</p>` : '';

    this.container.innerHTML = `
      <div class="activity-stage activity-stage--dev" data-dev-stage>
        ${this.renderPhaseStepper()}

        <div class="activity-dev-scroll" data-dev-scroll>
          ${this.renderSceneZone()}
          <div data-special-slot></div>
          <section class="prompt-zone">
            <div class="prompt-row">
              <div class="prompt-copy">
                ${stageStory}
                <p class="prompt-question">${activeQuestion}</p>
              </div>
              <button type="button" class="btn-icon" data-action="replay-question" aria-label="Escuchar pregunta">
                ${uiIcon('volumeOn', '', 18)}
              </button>
            </div>
            <div data-feedback-slot aria-live="polite"></div>
          </section>
        </div>

        <div class="activity-bottom-dock" data-bottom-dock>
          <div class="continue-dock-slot" data-continue-slot></div>
          <div class="emotion-bar-dock" data-emotion-bar-slot></div>
        </div>
      </div>
    `;

    bindSafeTap(this.container.querySelector('[data-action="replay-question"]'), () => {
      audioManager.playSfx('tap');
      this.playQuestionAudio();
    });

    this.mountSpecialMechanicSlot();
    this.hydrateSceneMedia();
    this.bindSceneHotspots();
    this.mountEmotionBar();
  }

  mountSpecialMechanicSlot() {
    const slotContainer = this.container.querySelector('[data-special-slot]');
    const config = this.activity.specialMechanic;
    if (!slotContainer || !config) return;

    const registeredHandler = specialMechanicsRegistry.get(config.type);
    if (registeredHandler) {
      this.activeMechanic = registeredHandler;
      if (typeof registeredHandler.renderSlot === 'function') {
        registeredHandler.renderSlot({
          container: slotContainer,
          activity: this.activity,
          engine: this,
          audioManager,
        });
      }
      return;
    }

    slotContainer.innerHTML = `
      <aside class="special-mechanic-slot" data-mechanic-type="${config.type}">
        <span class="special-mechanic-slot__title">${config.slotTitle}</span>
        <span class="special-mechanic-slot__tag">${config.blockTarget}</span>
      </aside>
    `;
  }

  mountEmotionBar() {
    const slot = this.container.querySelector('[data-emotion-bar-slot]');
    if (!slot) return;

    this.emotionBar = createEmotionBar({
      playSoundOnSelect: true,
      layout: 'row',
      onSelect: (emotion, _barApi, audioPromise) =>
        this.handleEmotionSelection(emotion, audioPromise),
    });

    slot.appendChild(this.emotionBar.element);
  }

  handleEmotionSelection(emotion, emotionAudioPromise) {
    if (this.phase !== 'development' || this.destroyed) return;

    if (this.activeMechanic && typeof this.activeMechanic.beforeEvaluate === 'function') {
      const gate = this.activeMechanic.beforeEvaluate({
        selectedEmotionId: emotion.id,
        activity: this.activity,
        engine: this,
      });
      if (gate && gate.allow === false) {
        audioManager.playSfx('retry');
        if (gate.message) {
          this.renderFeedback('retry', 'Un pasito antes', gate.message);
        }
        return;
      }
    }

    this.attempts += 1;

    if (emotion.id === this.activity.emotionTarget) {
      this.handleSuccess(emotion, emotionAudioPromise);
    } else {
      this.handleRetry(emotion, emotionAudioPromise);
    }
  }

  async playAfterEmotion(emotionAudioPromise, voicePayload) {
    if (emotionAudioPromise && typeof emotionAudioPromise.then === 'function') {
      const result = await emotionAudioPromise;
      if (this.destroyed || (result && result.status === 'cancelled')) {
        return { status: 'cancelled' };
      }
    }
    if (this.destroyed) return { status: 'cancelled' };
    return audioManager.playVoice(voicePayload);
  }

  handleSuccess(emotion, emotionAudioPromise) {
    const stage = this.getCurrentStage();
    const hasMoreStages =
      Array.isArray(this.activity.stages) &&
      this.stageIndex < this.activity.stages.length - 1;

    this.phase = 'validated';
    if (typeof this.onRevealEmotion === 'function') this.onRevealEmotion(true);
    if (!hasMoreStages) {
      sessionState.markActivityCompleted(this.activity.id);
    }

    this.emotionBar.markCorrect(emotion.id);
    this.emotionBar.setDisabled(true);

    const devStage = this.container.querySelector('[data-dev-stage]');
    if (devStage) devStage.classList.add('is-validated');

    const sceneZone = this.container.querySelector('.scene-zone');
    if (sceneZone) sceneZone.classList.remove('is-anger-tinted');

    this.sceneMeta = { ...this.sceneMeta, stageValidated: true };
    this.refreshSceneCanvas();

    audioManager.playSfx(hasMoreStages ? 'success' : 'celebration');
    const positiveText = stage ? stage.positiveFeedback : this.activity.feedback.positive;
    const positiveSrc =
      stage && stage.positiveAudioSrc ? stage.positiveAudioSrc : this.activity.audio.positive;
    const positiveVoicePromise = appConfig.isAutoReadEnabled()
      ? this.playAfterEmotion(emotionAudioPromise, {
          src: positiveSrc,
          label: positiveText,
        })
      : null;

    this.renderFeedback('positive', '¡Muy bien!', positiveText);

    if (this.activeMechanic && typeof this.activeMechanic.onSuccess === 'function') {
      this.activeMechanic.onSuccess({
        activity: this.activity,
        engine: this,
        audioManager,
      });
    }

    const continueSlot = this.container.querySelector('[data-continue-slot]');
    if (continueSlot) {
      if (hasMoreStages) {
        const nextNum = this.stageIndex + 2;
        const total = this.activity.stages.length;
        continueSlot.innerHTML = `
          <button type="button" class="btn btn-success btn-block" data-action="next-stage">
            <span>Continuar (Momento ${nextNum} de ${total})</span>
            ${uiIcon('arrowRight')}
          </button>
        `;
        bindSafeTap(continueSlot.querySelector('[data-action="next-stage"]'), () => {
          audioManager.playSfx('tap');
          this.stageIndex += 1;
          this.setPhase('development');
        });
      } else {
        continueSlot.innerHTML = `
          <button type="button" class="btn btn-success btn-block" data-action="go-closing">
            <span>Continuar al cierre</span>
            ${uiIcon('arrowRight')}
          </button>
        `;
        bindSafeTap(continueSlot.querySelector('[data-action="go-closing"]'), () => {
          audioManager.playSfx('tap');
          this.setPhase('closing');
        });
      }
    }

    this.trackCtaVoice(positiveVoicePromise, { expectedPhase: 'validated' });
    this.scrollDevContentToBottom();
  }

  handleRetry(emotion, emotionAudioPromise) {
    const stage = this.getCurrentStage();
    const retryText = stage ? stage.retryFeedback : this.activity.feedback.retry;
    this.emotionBar.markRetry(emotion.id);

    audioManager.playSfx('retry');
    const retrySrc = stage && stage.retryAudioSrc ? stage.retryAudioSrc : this.activity.audio.retry;
    if (appConfig.isAutoReadEnabled()) {
      this.playAfterEmotion(emotionAudioPromise, {
        src: retrySrc,
        label: retryText,
      });
    }

    this.renderFeedback(
      'retry',
      `Tocaste ${emotion.name} · ¡Inténtalo otra vez!`,
      retryText
    );
    this.scrollDevContentToBottom();
  }

  renderFeedback(kind, title, text) {
    const slot = this.container.querySelector('[data-feedback-slot]');
    if (!slot) return;

    const icon =
      kind === 'positive'
        ? `<span class="feedback-monster-mini">${renderMonsterVisual(this.activity.emotionTarget, this.zone ? this.zone.name : '')}</span>`
        : uiIcon('lightbulb', 'ui-icon--lg', 22);
    slot.innerHTML = `
      <div class="feedback-banner feedback-banner--${kind}">
        <span class="feedback-banner__icon" aria-hidden="true">${icon}</span>
        <div class="feedback-banner__body">
          <span class="feedback-banner__title">${title}</span>
          <p class="feedback-banner__text">${text}</p>
        </div>
      </div>
    `;
  }

  renderClosingPhase() {
    const hasNext = this.activity.id < 12;
    const hasBreathing = Boolean(this.activity.closingBreathing);

    this.container.innerHTML = `
      <div class="activity-stage">
        ${this.renderPhaseStepper()}

        <section class="closing-stage">
          <div class="closing-visual">
            <div class="closing-visual__item closing-visual__monster">${renderMonsterVisual(this.activity.emotionTarget, this.zone ? this.zone.name : '')}</div>
          </div>

          <div class="closing-body">
            <div class="closing-stars" aria-hidden="true">
              ${uiIcon('star', 'ui-icon--star', 26)}
              ${uiIcon('star', 'ui-icon--star', 26)}
              ${uiIcon('star', 'ui-icon--star', 26)}
            </div>
            <h2>¡Actividad ${this.activity.id} completada!</h2>
            <p>${this.activity.closingMessage}</p>
            ${
              hasBreathing
                ? `
                  <div class="calm-breath-box" data-breath-box>
                    <span class="calm-breath-sky" data-breath-sky aria-hidden="true">${uiIcon('cloudStorm', 'ui-icon--sky', 34)}</span>
                    <button type="button" class="btn btn-primary btn-compact" data-action="do-breath">
                      ${uiIcon('wind')}
                      <span data-breath-btn-text>Respirar profundo (0/3)</span>
                    </button>
                    <small data-breath-note>Toca 3 veces para despejar la tormenta</small>
                  </div>
                `
                : this.activity.closingTip
                  ? `<div class="closing-tip">${this.activity.closingTip}</div>`
                  : ''
            }
          </div>

          <div class="closing-actions">
            ${
              hasNext
                ? `<button type="button" class="btn btn-success btn-block" data-action="continue-next">
                    <span>CONTINUAR</span>
                    ${uiIcon('arrowRight')}
                  </button>`
                : `<button type="button" class="btn btn-success btn-block" data-action="finish-to-map">
                    <span>Finalizar</span>
                    ${uiIcon('check')}
                  </button>`
            }
            <div class="closing-actions-row">
              <button type="button" class="btn btn-secondary btn-compact" data-action="repeat-activity">
                ${uiIcon('repeat')}
                <span>Repetir</span>
              </button>
              <button type="button" class="btn btn-secondary btn-compact" data-action="back-to-map">
                ${uiIcon('map')}
                <span>Mapa</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    `;

    if (hasBreathing) {
      let breaths = 0;
      const breathBtn = this.container.querySelector('[data-action="do-breath"]');
      const breathBtnText = this.container.querySelector('[data-breath-btn-text]');
      const skyEl = this.container.querySelector('[data-breath-sky]');
      const noteEl = this.container.querySelector('[data-breath-note]');
      const steps = [
        { sky: 'cloudPartly', note: 'Inhala despacito... exhala suave (1/3)' },
        { sky: 'cloudPartly', note: '¡Qué bien! La nube se hace pequeña (2/3)' },
        { sky: 'sun', note: '¡Tormenta calmada! Tu corazón está tranquilo (3/3)' },
      ];

      bindSafeTap(breathBtn, () => {
        if (breaths >= 3) return;
        breaths += 1;
        const step = steps[breaths - 1];
        skyEl.innerHTML = uiIcon(step.sky, 'ui-icon--sky', 34);
        noteEl.textContent = step.note;
        breathBtnText.textContent =
          breaths < 3 ? `Respirar profundo (${breaths}/3)` : '¡Cielo en calma!';
        if (breaths === 3) {
          breathBtn.classList.remove('btn-primary');
          breathBtn.classList.add('btn-success');
        }
        audioManager.playSfx(breaths === 3 ? 'celebration' : 'breathe');
        audioManager.playVoice({
          src: `${ASSETS_CONFIG.audio.voices.act12BreathPrefix}${breaths}.mp3`,
          label: step.note,
          durationMs: 2400,
        });
      });
    }

    const continueBtn = this.container.querySelector('[data-action="continue-next"]');
    if (continueBtn) {
      bindSafeTap(continueBtn, () => {
        this.resetCtaAttention();
        audioManager.stopAll();
        audioManager.playSfx('tap');
        if (typeof this.onNextActivity === 'function') {
          this.onNextActivity(this.activity.id + 1);
        }
      });
    }

    const finishBtn = this.container.querySelector('[data-action="finish-to-map"]');
    if (finishBtn) {
      bindSafeTap(finishBtn, () => {
        this.resetCtaAttention();
        audioManager.stopAll();
        audioManager.playSfx('celebration');
        if (typeof this.onReturnToMap === 'function') {
          this.onReturnToMap({ preserveVoice: false });
        }
      });
    }

    bindSafeTap(this.container.querySelector('[data-action="repeat-activity"]'), () => {
      this.resetCtaAttention();
      audioManager.stopAll();
      audioManager.playSfx('tap');
      this.restart();
    });

    bindSafeTap(this.container.querySelector('[data-action="back-to-map"]'), () => {
      this.resetCtaAttention();
      audioManager.stopAll();
      audioManager.playSfx('tap');
      if (typeof this.onReturnToMap === 'function') {
        this.onReturnToMap({ preserveVoice: false });
      }
    });
  }

  replayCurrentAudio() {
    if (this.phase === 'intro') {
      this.playIntroAudio();
    } else if (this.phase === 'development') {
      this.playQuestionAudio();
    } else if (this.phase === 'validated') {
      const stage = this.getCurrentStage();
      const positiveText = stage ? stage.positiveFeedback : this.activity.feedback.positive;
      const positiveSrc =
        stage && stage.positiveAudioSrc ? stage.positiveAudioSrc : this.activity.audio.positive;
      this.trackCtaVoice(
        audioManager.playVoice({
          src: positiveSrc,
          label: positiveText,
        }),
        { expectedPhase: 'validated' }
      );
    } else if (this.phase === 'closing') {
      this.playClosingAudio();
    }
  }

  playIntroAudio() {
    if (this.activity.videoFirstIntro) {
      this.trackCtaVoice(null, { expectedPhase: 'intro' });
      return;
    }
    this.trackCtaVoice(
      audioManager.playVoice({
        src: this.activity.audio.intro,
        label: this.activity.introText,
      }),
      { expectedPhase: 'intro' }
    );
  }

  playQuestionAudio({ isAutoEntry = false } = {}) {
    const stage = this.getCurrentStage();
    if (stage) {
      if (this.activity.speakQuestionOnly || stage.speakQuestionOnly) {
        audioManager.playVoice({
          src: stage.audioSrc || this.activity.audio.question,
          label: stage.question,
        });
        return;
      }
      if (stage.shortCue) {
        audioManager.playVoice({
          src: stage.audioSrc || this.activity.audio.question,
          label: isAutoEntry ? stage.shortCue : stage.question,
        });
        return;
      }
      audioManager.playVoice({
        src: stage.audioSrc || this.activity.audio.question,
        label: `${stage.story} ${stage.question}`,
      });
      return;
    }
    audioManager.playVoice({
      src: this.activity.audio.question,
      label: this.activity.question,
    });
  }

  playClosingAudio() {
    this.trackCtaVoice(
      audioManager.playVoice({
        src: this.activity.audio.closing,
        label: `${this.activity.closingMessage} ${this.activity.closingTip || ''}`.trim(),
      }),
      { expectedPhase: 'closing' }
    );
  }

  cleanupSubcomponents({ preserveVoice = false } = {}) {
    this.resetCtaAttention();
    if (!preserveVoice) {
      audioManager.stopAll();
    }
    if (this.effectTimer) {
      clearTimeout(this.effectTimer);
      this.effectTimer = null;
    }
    this.cleanupVideoPlayer();
    if (this.emotionBar) {
      this.emotionBar.destroy();
      this.emotionBar = null;
    }
    if (this.activeMechanic && typeof this.activeMechanic.onDestroy === 'function') {
      this.activeMechanic.onDestroy();
      this.activeMechanic = null;
    }
  }

  destroy(options = {}) {
    this.destroyed = true;
    this.cleanupSubcomponents(options);
  }
}
