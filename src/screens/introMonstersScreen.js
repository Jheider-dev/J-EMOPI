import { EMOTIONS } from '../data/emotions.js';
import { ASSETS_CONFIG } from '../data/assetsConfig.js';
import { audioManager } from '../services/audioManager.js';
import { hydrateImageSlot, mountVideoSlot } from '../services/mediaLoader.js';
import { sessionState } from '../state/sessionState.js';
import { getMonsterSvg } from '../components/monsterIllustrations.js';
import { uiIcon } from '../components/uiIcons.js';
import { bindSafeTap } from '../utils/touchGuard.js';

export function renderIntroMonstersScreen({ container, navigate }) {
  const activeTimers = new Set();

  const screen = document.createElement('div');
  screen.className = 'screen intro-screen';
  screen.innerHTML = `
    <header class="top-bar">
      <button type="button" class="btn-icon" data-action="back" aria-label="Cambiar personaje">
        ${uiIcon('arrowLeft')}
      </button>
      <span class="top-bar-pill">Paso 2 de 2 · Los 6 Monstruos</span>
      <span style="width: 42px; flex-shrink: 0;"></span>
    </header>

    <section class="avatar-header">
      <h1>Los 6 Monstruos de EMOPI</h1>
    </section>

    <section class="video-placeholder" aria-label="Espacio para video o cuento introductorio">
      <div class="video-placeholder__stage" data-intro-video-stage>
        <button type="button" class="video-play-btn" data-action="play-story-video">
          ${uiIcon('play')}
          <span>Escuchar cuento de bienvenida</span>
        </button>
        <p class="video-story-preview" data-story-status>
          Toca para oír la historia o toca a cada monstruo para conocerlo.
        </p>
      </div>
      <span class="asset-placeholder-tag" style="background: rgba(255,255,255,0.16); color: #FFF;">
        ${ASSETS_CONFIG.video.introMonsters}
      </span>
    </section>

    <section class="monsters-intro-grid" aria-label="Tarjetas de los 6 monstruos">
      ${EMOTIONS.map(
        (emotion) => `
          <button
            type="button"
            class="monster-intro-card"
            data-monster-id="${emotion.id}"
            style="--emo-color: ${emotion.color}; --emo-dark: ${emotion.darkColor}; --emo-soft: ${emotion.softColor};"
          >
            <div data-intro-monster="${emotion.id}" style="width:clamp(34px,5.2vh,46px);height:clamp(34px,5.2vh,46px);flex-shrink:0;display:flex;align-items:center;justify-content:center;">
              ${getMonsterSvg(emotion.id)}
            </div>
            <div style="min-width: 0;">
              <h3>${emotion.name}</h3>
              <p>${emotion.monsterName}: ${emotion.shortDescription}</p>
            </div>
          </button>
        `
      ).join('')}
    </section>

    <footer style="flex-shrink: 0;">
      <button type="button" class="btn btn-success btn-block" data-action="go-map">
        ${uiIcon('map')}
        <span>Ir al Mundo de las Emociones</span>
      </button>
    </footer>
  `;

  audioManager.preloadAudio([
    ASSETS_CONFIG.audio.voices.introMonstersStory,
    ...EMOTIONS.map((e) => e.audioPath),
  ]);

  const cleanupVideo = mountVideoSlot({
    container: screen.querySelector('[data-intro-video-stage]'),
    src: ASSETS_CONFIG.video.introMonsters,
    onVideoPlay: () => {
      audioManager.stopVoice();
    },
  });

  EMOTIONS.forEach((emotion) => {
    hydrateImageSlot(
      screen.querySelector(`[data-intro-monster="${emotion.id}"]`),
      emotion.imagePath,
      emotion.monsterName
    );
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

  screen.querySelectorAll('[data-monster-id]').forEach((card) => {
    bindSafeTap(card, () => {
      const emotion = EMOTIONS.find((item) => item.id === card.dataset.monsterId);
      if (!emotion) return;
      card.classList.add('is-speaking');
      const timerId = window.setTimeout(() => {
        activeTimers.delete(timerId);
        card.classList.remove('is-speaking');
      }, 450);
      activeTimers.add(timerId);
      audioManager.playEmotion(emotion);
    }, { cooldownMs: 180 });
  });

  bindSafeTap(screen.querySelector('[data-action="back"]'), () => {
    audioManager.playSfx('tap');
    navigate('avatar');
  });

  bindSafeTap(screen.querySelector('[data-action="go-map"]'), () => {
    sessionState.markIntroSeen();
    audioManager.playSfx('celebration');
    navigate('map');
  });

  container.appendChild(screen);

  return () => {
    cleanupVideo();
    activeTimers.forEach((id) => clearTimeout(id));
    activeTimers.clear();
    audioManager.stopAll();
  };
}
