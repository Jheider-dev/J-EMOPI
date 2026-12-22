import { EMOTIONS } from '../data/emotions.js';
import { audioManager } from '../services/audioManager.js';
import { sessionState } from '../state/sessionState.js';
import { renderMonsterVisual } from '../components/monsterIllustrations.js';
import { renderSnowLayerMarkup } from '../components/snowLayer.js';
import { uiIcon } from '../components/uiIcons.js';
import { bindSafeTap } from '../utils/touchGuard.js';

export function renderWelcomeScreen({ container, navigate }) {
  const { soundEnabled } = sessionState.getState();
  const activeTimers = new Set();

  const screen = document.createElement('div');
  screen.className = 'screen welcome-screen has-snow-bg';
  screen.innerHTML = `
    ${renderSnowLayerMarkup({ enabled: true, variant: 'light', count: 16 })}
    <header class="top-bar">
      <span class="top-bar-pill">Inicial · 5 años</span>
      <button type="button" class="btn-icon" data-action="toggle-sound" aria-label="Activar o silenciar sonido">
        ${uiIcon(soundEnabled ? 'volumeOn' : 'volumeOff', '', 18)}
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
            style="--tile-bg: ${emotion.softColor}; --emo-color: ${emotion.color};"
            aria-label="Saludar a ${emotion.name}"
          >
            <span class="welcome-monster-art">
              ${renderMonsterVisual(emotion.id, emotion.name)}
            </span>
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
    </footer>
  `;

  screen.querySelectorAll('[data-monster-id]').forEach((btn) => {
    bindSafeTap(btn, () => {
      const emotion = EMOTIONS.find((item) => item.id === btn.dataset.monsterId);
      if (!emotion) return;
      btn.classList.remove('is-tapped');
      void btn.offsetWidth;
      btn.classList.add('is-tapped');
      const tid = window.setTimeout(() => {
        activeTimers.delete(tid);
        btn.classList.remove('is-tapped');
      }, 520);
      activeTimers.add(tid);
      audioManager.playEmotion(emotion);
    }, { cooldownMs: 180 });
  });

  const soundBtn = screen.querySelector('[data-action="toggle-sound"]');
  bindSafeTap(soundBtn, () => {
    const enabled = sessionState.toggleSound();
    audioManager.setMuted(!enabled);
    soundBtn.innerHTML = uiIcon(enabled ? 'volumeOn' : 'volumeOff', '', 18);
    if (enabled) audioManager.playSfx('tap');
  }, { cooldownMs: 160 });

  bindSafeTap(screen.querySelector('[data-action="start"]'), () => {
    audioManager.playSfx('success');
    navigate('intro');
  });

  container.appendChild(screen);

  return () => {
    activeTimers.forEach((id) => clearTimeout(id));
    activeTimers.clear();
  };
}
