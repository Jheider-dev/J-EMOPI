import { getEmotionById } from '../data/emotions.js';
import { ASSETS_CONFIG } from '../data/assetsConfig.js';
import { audioManager } from '../services/audioManager.js';
import { hydrateImageSlot, mountVideoSlot } from '../services/mediaLoader.js';
import { sessionState } from '../state/sessionState.js';
import { createEmotionBar } from '../components/emotionBar.js';
import { getAvatarSvg, getMonsterSvg } from '../components/monsterIllustrations.js';
import { renderActivitySceneSvg } from '../components/sceneIllustrations.js';
import { uiIcon } from '../components/uiIcons.js';
import { bindSafeTap } from '../utils/touchGuard.js';

const specialMechanicsRegistry = new Map();

export class ActivityEngine {
  static registerSpecialMechanic(type, handler) {
    if (!type || !handler) return;
    specialMechanicsRegistry.set(type, handler);
  }

  constructor({ activity, container, onReturnToMap, onNextActivity }) {
    this.activity = activity;
    this.zone = getEmotionById(activity.zoneId);
    this.container = container;
    this.onReturnToMap = onReturnToMap;
    this.onNextActivity = onNextActivity;

    this.phase = 'intro';
    this.attempts = 0;
    this.destroyed = false;
    this.sceneMeta = {};
    this.emotionBar = null;
    this.activeMechanic = null;
    this.videoCleanup = null;
  }

  mount() {
    const tracks = Object.values(this.activity.audio || {});
    if (this.activity.introMedia && this.activity.introMedia.voiceSrc) {
      tracks.push(this.activity.introMedia.voiceSrc);
    }
    audioManager.preloadAudio(tracks);
    this.setPhase('intro');
  }

  restart() {
    if (this.destroyed) return;
    this.attempts = 0;
    this.sceneMeta = {};
    this.setPhase('intro');
  }

  setPhase(nextPhase) {
    if (this.destroyed) return;
    this.cleanupSubcomponents();
    this.phase = nextPhase;

    if (nextPhase === 'intro') {
      this.renderIntroPhase();
      this.playIntroAudio();
    } else if (nextPhase === 'development') {
      this.renderDevelopmentPhase();
      this.playQuestionAudio();
    } else if (nextPhase === 'closing') {
      this.renderClosingPhase();
      this.playClosingAudio();
    }
  }

  updateSceneMeta(partialMeta) {
    this.sceneMeta = { ...this.sceneMeta, ...partialMeta };
    this.refreshSceneCanvas();
  }

  clearFeedback() {
    const slot = this.container.querySelector('[data-feedback-slot]');
    if (slot) slot.innerHTML = '';
  }

  renderPhaseStepper() {
    const isIntro = this.phase === 'intro';
    const isDev = this.phase === 'development' || this.phase === 'validated';
    const isClosing = this.phase === 'closing';

    return `
      <div class="phase-stepper" aria-label="Etapas de la actividad">
        <span class="phase-pill ${isIntro ? 'is-active' : 'is-done'}">1. Inicio</span>
        <span class="phase-pill ${isDev ? 'is-active' : isClosing ? 'is-done' : ''}">2. Desarrollo</span>
        <span class="phase-pill ${isClosing ? 'is-active' : ''}">3. Cierre</span>
      </div>
    `;
  }

  buildSceneCanvasContent({ showValidatedBadge = false } = {}) {
    const { avatar } = sessionState.getState();
    const avatarId = avatar || 'nino';
    const svg = renderActivitySceneSvg({
      activity: this.activity,
      avatarId,
      phase: this.phase,
      zoneColor: this.zone ? this.zone.color : '#FFD43B',
      sceneMeta: this.sceneMeta,
    });

    const soundBurst =
      !showValidatedBadge && this.activity.scene.soundCue
        ? `<span class="scene-sound-burst">${this.activity.scene.soundCue}</span>`
        : '';

    const validatedBadge =
      showValidatedBadge && this.activity.scene.validatedBadge
        ? `<span class="scene-state-badge">${this.activity.scene.validatedBadge}</span>`
        : '';

    return `
      <div class="scene-visual-media" data-scene-media>
        ${svg}
      </div>
      ${soundBurst}
      ${validatedBadge}
    `;
  }

  hydrateSceneMedia() {
    const hasInteractiveSvgHotspots =
      this.phase === 'development' &&
      (this.activity.id === 11 || this.activity.id === 12);
    if (hasInteractiveSvgHotspots) return;

    const mediaEl = this.container.querySelector('[data-scene-media]');
    if (!mediaEl) return;

    const videoSrc =
      this.phase === 'intro' && this.activity.introMedia
        ? this.activity.introMedia.videoSrc
        : '';

    if (videoSrc) {
      this.videoCleanup = mountVideoSlot({
        container: mediaEl,
        src: videoSrc,
        poster: this.activity.scene.imagePath,
        onVideoPlay: () => {
          audioManager.stopVoice();
        },
        onReady: () => {
          const strip = this.container.querySelector('[data-intro-media-strip]');
          if (strip) strip.style.display = 'none';
        },
      });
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
    if (this.videoCleanup) {
      this.videoCleanup();
      this.videoCleanup = null;
    }
    canvas.innerHTML = this.buildSceneCanvasContent({
      showValidatedBadge: this.phase === 'validated',
    });
    this.hydrateSceneMedia();
    this.bindSceneHotspots();
  }

  renderSceneZone({ showIntroMedia = false } = {}) {
    const media = showIntroMedia ? this.activity.introMedia : null;
    const mediaStrip = media
      ? `
        <div class="scene-media-strip" data-intro-media-strip>
          <div class="scene-media-strip__copy">
            <span class="scene-media-strip__title">${media.title}</span>
            <span class="scene-media-strip__sub">${media.subtitle}</span>
          </div>
          <button type="button" class="scene-media-btn" data-action="play-intro-media">
            ${uiIcon('play')}
            <span>${media.buttonLabel}</span>
          </button>
        </div>
      `
      : '';

    return `
      <section class="scene-zone" aria-label="Escena de la actividad">
        <div class="scene-zone__meta">
          <span class="perspective-pill">${this.activity.perspectiveLabel}</span>
          <span class="asset-placeholder-tag">${this.activity.scene.imagePath}</span>
        </div>

        <div class="scene-canvas" data-scene-canvas>
          ${this.buildSceneCanvasContent({ showValidatedBadge: this.phase === 'validated' })}
        </div>

        ${mediaStrip}
      </section>
    `;
  }

  renderIntroPhase() {
    const hasPictos = Array.isArray(this.activity.rhymePictos);
    const pictoClass =
      hasPictos && this.activity.rhymePictos.length >= 4
        ? 'rhyme-pictos rhyme-pictos--4'
        : 'rhyme-pictos';

    const pictos = hasPictos
      ? `
        <div class="${pictoClass}" aria-label="Pictogramas de gestos">
          ${this.activity.rhymePictos
            .map((item) => `<span class="rhyme-picto-chip">${item}</span>`)
            .join('')}
        </div>
      `
      : '';

    this.container.innerHTML = `
      <div class="activity-stage">
        ${this.renderPhaseStepper()}
        ${this.renderSceneZone({ showIntroMedia: true })}

        <section class="prompt-zone">
          <div class="prompt-row">
            <div class="prompt-copy">
              <p class="prompt-story">${this.activity.introText}</p>
            </div>
            <button type="button" class="btn-icon" data-action="replay-intro" aria-label="Escuchar historia">
              ${uiIcon('volumeOn')}
            </button>
          </div>
          ${pictos}
          <button type="button" class="btn btn-primary btn-block" data-action="go-development">
            <span>${this.activity.introActionLabel || 'Responder ahora'}</span>
            ${uiIcon('arrowRight')}
          </button>
        </section>
      </div>
    `;

    this.hydrateSceneMedia();

    const mediaBtn = this.container.querySelector('[data-action="play-intro-media"]');
    if (mediaBtn && this.activity.introMedia) {
      bindSafeTap(mediaBtn, () => {
        const media = this.activity.introMedia;
        if (media.sfx) audioManager.playSfx(media.sfx);
        this.updateSceneMeta({ mediaPlayed: true });
        audioManager.playVoice({
          src: media.voiceSrc || '',
          label: media.voiceLabel,
          durationMs: 3600,
        });
      });
    }

    bindSafeTap(this.container.querySelector('[data-action="replay-intro"]'), () => {
      audioManager.playSfx('tap');
      this.playIntroAudio();
    });

    bindSafeTap(this.container.querySelector('[data-action="go-development"]'), () => {
      audioManager.playSfx('tap');
      this.setPhase('development');
    });
  }

  renderDevelopmentPhase() {
    this.container.innerHTML = `
      <div class="activity-stage">
        ${this.renderPhaseStepper()}
        ${this.renderSceneZone()}

        <div data-special-slot></div>

        <section class="prompt-zone">
          <div class="prompt-row">
            <div class="prompt-copy">
              <p class="prompt-question">${this.activity.question}</p>
            </div>
            <button type="button" class="btn-icon" data-action="replay-question" aria-label="Escuchar pregunta">
              ${uiIcon('volumeOn')}
            </button>
          </div>
          <div data-feedback-slot aria-live="polite"></div>
          <div data-continue-slot></div>
        </section>

        <div class="emotion-bar-dock" data-emotion-bar-slot></div>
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
      if (this.destroyed || (result && result.status === 'cancelled')) return;
    }
    if (this.destroyed) return;
    audioManager.playVoice(voicePayload);
  }

  handleSuccess(emotion, emotionAudioPromise) {
    this.phase = 'validated';
    sessionState.markActivityCompleted(this.activity.id);

    this.emotionBar.markCorrect(emotion.id);
    this.emotionBar.setDisabled(true);

    this.refreshSceneCanvas();

    audioManager.playSfx('celebration');
    this.playAfterEmotion(emotionAudioPromise, {
      src: this.activity.audio.positive,
      label: this.activity.feedback.positive,
    });

    this.renderFeedback('positive', '¡Muy bien!', this.activity.feedback.positive);

    if (this.activeMechanic && typeof this.activeMechanic.onSuccess === 'function') {
      this.activeMechanic.onSuccess({
        activity: this.activity,
        engine: this,
        audioManager,
      });
    }

    const continueSlot = this.container.querySelector('[data-continue-slot]');
    if (continueSlot) {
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

  handleRetry(emotion, emotionAudioPromise) {
    this.emotionBar.markRetry(emotion.id);

    audioManager.playSfx('retry');
    this.playAfterEmotion(emotionAudioPromise, {
      src: this.activity.audio.retry,
      label: this.activity.feedback.retry,
    });

    this.renderFeedback(
      'retry',
      `Tocaste ${emotion.name} · ¡Inténtalo otra vez!`,
      this.activity.feedback.retry
    );
  }

  renderFeedback(kind, title, text) {
    const slot = this.container.querySelector('[data-feedback-slot]');
    if (!slot) return;

    const icon =
      kind === 'positive'
        ? uiIcon('star', 'ui-icon--lg ui-icon--star')
        : uiIcon('lightbulb', 'ui-icon--lg');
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
    const { avatar } = sessionState.getState();
    const avatarId = avatar || 'nino';
    const hasNext = this.activity.id < 12;
    const hasBreathing = Boolean(this.activity.closingBreathing);

    this.container.innerHTML = `
      <div class="activity-stage">
        ${this.renderPhaseStepper()}

        <section class="closing-stage">
          <div class="closing-visual">
            <div class="closing-visual__item" data-closing-monster>${getMonsterSvg(this.activity.emotionTarget)}</div>
            <div class="closing-visual__item" data-closing-avatar>${getAvatarSvg(avatarId)}</div>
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
            <button type="button" class="btn btn-success btn-block" data-action="back-to-map">
              ${uiIcon('map')}
              <span>Volver al mapa</span>
            </button>
            <div class="closing-actions-row">
              <button type="button" class="btn btn-secondary btn-compact" data-action="repeat-activity">
                ${uiIcon('repeat')}
                <span>Repetir</span>
              </button>
              ${
                hasNext
                  ? `<button type="button" class="btn btn-secondary btn-compact" data-action="next-activity">
                      <span>Siguiente (${this.activity.id + 1})</span>
                      ${uiIcon('arrowRight')}
                    </button>`
                  : ''
              }
            </div>
          </div>
        </section>
      </div>
    `;

    hydrateImageSlot(
      this.container.querySelector('[data-closing-monster]'),
      ASSETS_CONFIG.images.monsters[this.activity.emotionTarget],
      this.zone ? this.zone.name : ''
    );
    hydrateImageSlot(
      this.container.querySelector('[data-closing-avatar]'),
      ASSETS_CONFIG.images.avatars[avatarId],
      avatarId
    );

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

    bindSafeTap(this.container.querySelector('[data-action="back-to-map"]'), () => {
      audioManager.playSfx('tap');
      if (typeof this.onReturnToMap === 'function') {
        this.onReturnToMap();
      }
    });

    bindSafeTap(this.container.querySelector('[data-action="repeat-activity"]'), () => {
      audioManager.playSfx('tap');
      this.restart();
    });

    const nextBtn = this.container.querySelector('[data-action="next-activity"]');
    if (nextBtn) {
      bindSafeTap(nextBtn, () => {
        audioManager.playSfx('tap');
        if (typeof this.onNextActivity === 'function') {
          this.onNextActivity(this.activity.id + 1);
        }
      });
    }
  }

  playIntroAudio() {
    audioManager.playVoice({
      src: this.activity.audio.intro,
      label: this.activity.introText,
    });
  }

  playQuestionAudio() {
    audioManager.playVoice({
      src: this.activity.audio.question,
      label: this.activity.question,
    });
  }

  playClosingAudio() {
    audioManager.playVoice({
      src: this.activity.audio.closing,
      label: `${this.activity.closingMessage} ${this.activity.closingTip || ''}`.trim(),
    });
  }

  cleanupSubcomponents() {
    audioManager.stopAll();
    if (this.videoCleanup) {
      this.videoCleanup();
      this.videoCleanup = null;
    }
    if (this.emotionBar) {
      this.emotionBar.destroy();
      this.emotionBar = null;
    }
    if (this.activeMechanic && typeof this.activeMechanic.onDestroy === 'function') {
      this.activeMechanic.onDestroy();
      this.activeMechanic = null;
    }
  }

  destroy() {
    this.destroyed = true;
    this.cleanupSubcomponents();
  }
}
