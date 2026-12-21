import { EMOTIONS } from '../data/emotions.js';
import { ASSETS_CONFIG } from '../data/assetsConfig.js';
import { audioManager } from '../services/audioManager.js';
import { mountVideoSlot } from '../services/mediaLoader.js';
import { sessionState } from '../state/sessionState.js';
import { renderMonsterVisual } from '../components/monsterIllustrations.js';
import { uiIcon } from '../components/uiIcons.js';
import { bindSafeTap } from '../utils/touchGuard.js';

export function renderIntroMonstersScreen({ container, navigate }) {
  const activeTimers = new Set();
  let activeVideo = null;
  let activeIndex = 0;
  let scrollRaf = null;

  const screen = document.createElement('div');
  screen.className = 'screen intro-screen';
  screen.innerHTML = `
    <header class="top-bar">
      <button type="button" class="btn-icon" data-action="back" aria-label="Volver al inicio">
        ${uiIcon('arrowLeft', '', 18)}
      </button>
      <span class="top-bar-pill">Los 6 Monstruos</span>
      <span style="width: 38px; flex-shrink: 0;"></span>
    </header>

    <section class="intro-video-card" aria-label="Video cuento de bienvenida">
      <div class="intro-video-frame" data-intro-video-frame>
        <div class="intro-video-stage" data-intro-video-stage>
          <button type="button" class="video-play-btn" data-action="play-story-video">
            ${uiIcon('play')}
            <span>Escuchar cuento de bienvenida</span>
          </button>
          <p class="video-story-preview" data-story-status>
            Toca para oír la historia o desliza y toca a cada monstruo para escucharlo.
          </p>
        </div>
      </div>
      <span class="asset-placeholder-tag">${ASSETS_CONFIG.video.introMonsters}</span>
    </section>

    <section class="monsters-carousel-section" aria-label="Pasarela de los 6 monstruos de EMOPI">
      <div class="monsters-carousel-track" data-carousel-track role="region" aria-label="Desliza para conocer los 6 monstruos">
        ${EMOTIONS.map(
          (emotion, idx) => `
            <button
              type="button"
              class="monster-carousel-card ${idx === 0 ? 'is-active' : ''}"
              data-monster-id="${emotion.id}"
              data-card-index="${idx}"
              style="--emo-color: ${emotion.color}; --emo-dark: ${emotion.darkColor}; --emo-soft: ${emotion.softColor};"
              aria-label="${emotion.name}, ${emotion.monsterName}: ${emotion.shortDescription}"
            >
              <span class="monster-carousel-art">
                ${renderMonsterVisual(emotion.id, emotion.monsterName)}
              </span>
              <div class="monster-carousel-body">
                <div class="monster-carousel-head">
                  <h3>${emotion.name}</h3>
                  <span class="monster-carousel-name">${emotion.monsterName}</span>
                </div>
                <p class="monster-carousel-desc">${emotion.shortDescription}</p>
              </div>
              <span class="monster-carousel-audio-hint" aria-hidden="true">
                ${uiIcon('volumeOn', '', 15)}
              </span>
            </button>
          `
        ).join('')}
      </div>

      <div class="monsters-carousel-nav" aria-label="Controles de la pasarela">
        <button type="button" class="carousel-arrow-btn" data-action="carousel-prev" aria-label="Emoción anterior">
          ${uiIcon('arrowLeft', '', 15)}
        </button>
        <div class="carousel-dots" role="tablist" aria-label="Elegir monstruo">
          ${EMOTIONS.map(
            (emotion, idx) => `
              <button
                type="button"
                class="carousel-dot ${idx === 0 ? 'is-active' : ''}"
                data-dot-index="${idx}"
                style="--dot-color: ${emotion.color};"
                role="tab"
                aria-selected="${idx === 0}"
                aria-label="Ver ${emotion.name}"
              ></button>
            `
          ).join('')}
        </div>
        <button type="button" class="carousel-arrow-btn" data-action="carousel-next" aria-label="Siguiente emoción">
          ${uiIcon('arrowRight', '', 15)}
        </button>
      </div>
    </section>

    <footer style="flex-shrink: 0;">
      <button type="button" class="btn btn-success btn-block" data-action="go-map">
        ${uiIcon('map')}
        <span>Ir al mapa</span>
        ${uiIcon('arrowRight')}
      </button>
    </footer>
  `;

  const videoCard = screen.querySelector('.intro-video-card');
  const videoFrame = screen.querySelector('[data-intro-video-frame]');
  const videoStage = screen.querySelector('[data-intro-video-stage]');
  let videoSoundBtn = null;

  function syncVideoSoundBtn() {
    if (!videoSoundBtn || !activeVideo) return;
    const isMuted = activeVideo.muted || audioManager.isMuted();
    videoSoundBtn.innerHTML = uiIcon(isMuted ? 'volumeOff' : 'volumeOn', '', 16);
    videoSoundBtn.setAttribute(
      'aria-label',
      isMuted ? 'Activar sonido del cuento' : 'Silenciar cuento'
    );
    videoSoundBtn.classList.toggle('is-unmuted', !isMuted);
  }

  function mountWelcomeVideoOverlay(video) {
    if (!videoFrame || !video) return;
    videoFrame.querySelectorAll('[data-video-overlay]').forEach((el) => el.remove());

    const actions = document.createElement('div');
    actions.className = 'video-overlay-actions';
    actions.setAttribute('data-video-overlay', '');

    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'video-skip-btn';
    replayBtn.setAttribute('aria-label', 'Repetir cuento de bienvenida');
    replayBtn.innerHTML = `${uiIcon('repeat', '', 14)}<span>Repetir</span>`;
    bindSafeTap(
      replayBtn,
      () => {
        if (!activeVideo) return;
        audioManager.stopVoice();
        try {
          activeVideo.currentTime = 0;
        } catch {
          // Reinicio seguro
        }
        if (audioManager.isMuted()) {
          if (!sessionState.getState().soundEnabled) {
            sessionState.toggleSound();
          }
          audioManager.setMuted(false);
        }
        audioManager.setActiveVideoUserMuted(false);
        activeVideo.play().catch(() => {});
        syncVideoSoundBtn();
      },
      { cooldownMs: 200 }
    );
    actions.appendChild(replayBtn);

    const soundBtn = document.createElement('button');
    soundBtn.type = 'button';
    soundBtn.className = 'video-ctrl-btn';
    videoSoundBtn = soundBtn;
    syncVideoSoundBtn();
    bindSafeTap(
      soundBtn,
      () => {
        if (!activeVideo) return;
        const currentlyMuted = activeVideo.muted || audioManager.isMuted();
        if (currentlyMuted && audioManager.isMuted()) {
          if (!sessionState.getState().soundEnabled) {
            sessionState.toggleSound();
          }
          audioManager.setMuted(false);
        }
        const nextUserMuted = !currentlyMuted;
        audioManager.setActiveVideoUserMuted(nextUserMuted);
        if (!nextUserMuted) {
          activeVideo.play().catch(() => {});
        }
        syncVideoSoundBtn();
      },
      { cooldownMs: 180 }
    );
    actions.appendChild(soundBtn);

    videoFrame.appendChild(actions);
  }

  const cleanupVideo = mountVideoSlot({
    container: videoStage,
    src: ASSETS_CONFIG.video.introMonsters,
    autoPlay: true,
    loopScene: false,
    isIntroVideo: true,
    muted: audioManager.isMuted(),
    showNativeControls: false,
    onVideoPlay: () => {
      syncVideoSoundBtn();
    },
    onAutoplayMuted: () => {
      audioManager.setActiveVideoUserMuted(true);
      syncVideoSoundBtn();
    },
    onReady: (video) => {
      activeVideo = video;
      audioManager.registerActiveVideo(video, { baseVolume: 1, userMuted: false });
      if (videoCard) videoCard.classList.add('has-real-video');
      if (videoFrame) videoFrame.classList.add('has-real-video');
      mountWelcomeVideoOverlay(video);
    },
    onFallback: () => {
      activeVideo = null;
      if (videoCard) videoCard.classList.remove('has-real-video');
      if (videoFrame) videoFrame.classList.remove('has-real-video');
    },
  });

  const statusText = screen.querySelector('[data-story-status]');
  const playStoryBtn = screen.querySelector('[data-action="play-story-video"]');
  if (playStoryBtn) {
    bindSafeTap(playStoryBtn, () => {
      audioManager.playSfx('tap');
      if (statusText) {
        statusText.textContent =
          '“Había una vez seis monstruitos de colores que ayudaban a los niños a entender cómo se sienten...”';
      }
      audioManager.playVoice({
        src: ASSETS_CONFIG.audio.voices.introMonstersStory,
        label: 'Cuento de EMOPI: Conoce a Alegría, Tristeza, Sorpresa, Miedo, Asco e Ira.',
        durationMs: 4000,
      });
    });
  }

  const track = screen.querySelector('[data-carousel-track]');
  const cards = Array.from(screen.querySelectorAll('.monster-carousel-card'));
  const dots = Array.from(screen.querySelectorAll('.carousel-dot'));
  const prevBtn = screen.querySelector('[data-action="carousel-prev"]');
  const nextBtn = screen.querySelector('[data-action="carousel-next"]');

  function updateActiveIndicators(nextIdx) {
    activeIndex = Math.max(0, Math.min(EMOTIONS.length - 1, nextIdx));
    cards.forEach((card, idx) => {
      card.classList.toggle('is-active', idx === activeIndex);
    });
    dots.forEach((dot, idx) => {
      const isCurrent = idx === activeIndex;
      dot.classList.toggle('is-active', isCurrent);
      dot.setAttribute('aria-selected', String(isCurrent));
    });
    if (prevBtn) prevBtn.disabled = activeIndex === 0;
    if (nextBtn) nextBtn.disabled = activeIndex === EMOTIONS.length - 1;
  }

  function scrollToCard(index) {
    const clamped = Math.max(0, Math.min(cards.length - 1, index));
    updateActiveIndicators(clamped);
    const target = cards[clamped];
    if (!target || !track) return;
    const desiredLeft = target.offsetLeft - (track.clientWidth - target.clientWidth) / 2;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const clampedLeft = Math.max(0, Math.min(maxScroll, desiredLeft));
    if (typeof track.scrollTo === 'function') {
      track.scrollTo({ left: clampedLeft, behavior: 'smooth' });
    } else {
      track.scrollLeft = clampedLeft;
    }
  }

  function speakMonsterCard(card, emotion) {
    cards.forEach((c) => c.classList.remove('is-speaking'));
    card.classList.remove('is-tapped');
    void card.offsetWidth;
    card.classList.add('is-speaking', 'is-tapped');

    const tapTimer = window.setTimeout(() => {
      activeTimers.delete(tapTimer);
      card.classList.remove('is-tapped');
    }, 520);
    activeTimers.add(tapTimer);

    audioManager.playSfx('tap');
    const fullMessage = `${emotion.name}. ${emotion.monsterName}: ${emotion.shortDescription}`;
    audioManager
      .playVoice({
        src: emotion.audioPath,
        label: fullMessage,
      })
      .then(() => {
        if (card.isConnected) {
          card.classList.remove('is-speaking');
        }
      });
  }

  cards.forEach((card, idx) => {
    bindSafeTap(
      card,
      () => {
        const emotion = EMOTIONS[idx];
        if (!emotion) return;
        scrollToCard(idx);
        speakMonsterCard(card, emotion);
      },
      { cooldownMs: 180 }
    );
  });

  dots.forEach((dot, idx) => {
    bindSafeTap(
      dot,
      () => {
        audioManager.playSfx('tap');
        scrollToCard(idx);
      },
      { cooldownMs: 140 }
    );
  });

  if (prevBtn) {
    bindSafeTap(
      prevBtn,
      () => {
        audioManager.playSfx('tap');
        scrollToCard(activeIndex - 1);
      },
      { cooldownMs: 150 }
    );
  }

  if (nextBtn) {
    bindSafeTap(
      nextBtn,
      () => {
        audioManager.playSfx('tap');
        scrollToCard(activeIndex + 1);
      },
      { cooldownMs: 150 }
    );
  }

  const handleTrackScroll = () => {
    if (scrollRaf !== null) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = null;
      if (!track || !cards.length) return;
      const centerX = track.scrollLeft + track.clientWidth / 2;
      let closestIdx = activeIndex;
      let closestDist = Infinity;
      cards.forEach((card, idx) => {
        const cardCenter = card.offsetLeft + card.clientWidth / 2;
        const dist = Math.abs(cardCenter - centerX);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }
      });
      if (closestIdx !== activeIndex) {
        updateActiveIndicators(closestIdx);
      }
    });
  };

  if (track) {
    track.addEventListener('scroll', handleTrackScroll, { passive: true });
  }

  updateActiveIndicators(0);

  bindSafeTap(screen.querySelector('[data-action="back"]'), () => {
    audioManager.playSfx('tap');
    navigate('welcome');
  });

  bindSafeTap(screen.querySelector('[data-action="go-map"]'), () => {
    sessionState.markIntroSeen();
    audioManager.playSfx('celebration');
    navigate('map');
  });

  container.appendChild(screen);

  return () => {
    if (scrollRaf !== null) cancelAnimationFrame(scrollRaf);
    if (track) track.removeEventListener('scroll', handleTrackScroll);
    if (activeVideo) {
      audioManager.unregisterActiveVideo(activeVideo);
      activeVideo = null;
    }
    cleanupVideo();
    activeTimers.forEach((id) => clearTimeout(id));
    activeTimers.clear();
    audioManager.stopAll();
  };
}
