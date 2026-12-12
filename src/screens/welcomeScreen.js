import { EMOTIONS } from '../data/emotions.js';
import { ASSETS_CONFIG } from '../data/assetsConfig.js';
import { audioManager } from '../services/audioManager.js';
import { hydrateImageSlot } from '../services/mediaLoader.js';
import { sessionState } from '../state/sessionState.js';
import { getMonsterSvg } from '../components/monsterIllustrations.js';
import { uiIcon } from '../components/uiIcons.js';
import { bindSafeTap } from '../utils/touchGuard.js';

export function renderWelcomeScreen({ container, navigate }) {
  const { soundEnabled, avatar } = sessionState.getState();

  const screen = document.createElement('div');
  screen.className = 'screen welcome-screen';
  screen.innerHTML = `
    <div class="welcome-decor" aria-hidden="true">
      <div class="welcome-cloud welcome-cloud--1"></div>
      <div class="welcome-cloud welcome-cloud--2"></div>
    </div>

    <header class="top-bar" style="position: relative; z-index: 2;">
      <span class="top-bar-pill">Inicial · 5 años</span>
      <button type="button" class="btn-icon" data-action="toggle-sound" aria-label="Activar o silenciar sonido">
        ${uiIcon(soundEnabled ? 'volumeOn' : 'volumeOff')}
      </button>
    </header>

    <section class="welcome-hero">
      <span class="welcome-kicker">Aprende jugando con tus emociones</span>
      <h1 class="welcome-title" aria-label="EMOPI">
        <span>E</span><span>M</span><span>O</span><span>P</span><span>I</span>
      </h1>
      <p class="welcome-subtitle">
        Conoce a los 6 monstruos de las emociones y recorre su mundo de colores.
      </p>
    </section>

    <section class="welcome-parade" aria-label="Los 6 monstruos de EMOPI">
      ${EMOTIONS.map(
        (emotion) => `
          <button
            type="button"
            class="welcome-monster-tile"
            data-monster-id="${emotion.id}"
            style="--tile-bg: ${emotion.softColor};"
            aria-label="Saludar a ${emotion.name}"
          >
            <div data-monster-slot="${emotion.id}" style="width:clamp(38px,7vh,60px);height:clamp(38px,7vh,60px);display:flex;align-items:center;justify-content:center;">
              ${getMonsterSvg(emotion.id)}
            </div>
            <span>${emotion.name}</span>
          </button>
        `
      ).join('')}
    </section>

    <footer class="welcome-actions">
      <button type="button" class="btn btn-primary btn-block welcome-cta" data-action="start">
        ${uiIcon('play')}
        <span>¡Comenzar!</span>
      </button>
      ${
        avatar
          ? `<button type="button" class="btn btn-secondary btn-block" data-action="resume-map">
              ${uiIcon('map')}
              <span>Ir directo al mapa</span>
            </button>`
          : ''
      }
    </footer>
  `;

  EMOTIONS.forEach((emotion) => {
    hydrateImageSlot(
      screen.querySelector(`[data-monster-slot="${emotion.id}"]`),
      emotion.imagePath,
      emotion.name
    );
  });

  screen.querySelectorAll('[data-monster-id]').forEach((btn) => {
    bindSafeTap(btn, () => {
      const emotion = EMOTIONS.find((item) => item.id === btn.dataset.monsterId);
      if (emotion) audioManager.playEmotion(emotion);
    }, { cooldownMs: 180 });
  });

  const soundBtn = screen.querySelector('[data-action="toggle-sound"]');
  bindSafeTap(soundBtn, () => {
    const enabled = sessionState.toggleSound();
    audioManager.setMuted(!enabled);
    soundBtn.innerHTML = uiIcon(enabled ? 'volumeOn' : 'volumeOff');
    if (enabled) audioManager.playSfx('tap');
  }, { cooldownMs: 160 });

  bindSafeTap(screen.querySelector('[data-action="start"]'), () => {
    audioManager.playSfx('success');
    audioManager.playVoice({
      src: ASSETS_CONFIG.audio.voices.welcomeStart,
      label: '¡Bienvenido a EMOPI! Vamos a elegir tu personaje.',
    });
    navigate('avatar');
  });

  const resumeBtn = screen.querySelector('[data-action="resume-map"]');
  if (resumeBtn) {
    bindSafeTap(resumeBtn, () => {
      audioManager.playSfx('tap');
      navigate('map');
    });
  }

  container.appendChild(screen);

  return () => {
    audioManager.stopAll();
  };
}
