import { EMOTIONS } from '../data/emotions.js';
import { audioManager } from '../services/audioManager.js';
import { hydrateImageSlot } from '../services/mediaLoader.js';
import { getMonsterSvg } from './monsterIllustrations.js';
import { uiIcon } from './uiIcons.js';
import { bindSafeTap } from '../utils/touchGuard.js';

export function createEmotionBar({
  onSelect,
  playSoundOnSelect = true,
  layout = 'grid',
} = {}) {
  const container = document.createElement('section');
  container.className = `emotion-bar ${layout === 'row' ? 'emotion-bar--row' : ''}`;
  container.setAttribute('aria-label', 'Barra de 6 Emociones');

  const buttons = new Map();
  let disabled = false;
  let highlightTimer = null;

  EMOTIONS.forEach((emotion) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'emotion-chip';
    btn.dataset.emotionId = emotion.id;
    btn.style.setProperty('--emo-color', emotion.color);
    btn.style.setProperty('--emo-dark', emotion.darkColor);
    btn.style.setProperty('--emo-soft', emotion.softColor);
    btn.setAttribute('aria-label', `${emotion.name}`);
    btn.innerHTML = `
      <span class="emotion-chip__face" data-face-slot>${getMonsterSvg(emotion.id)}</span>
      <span class="emotion-chip__label">${emotion.name}</span>
    `;

    hydrateImageSlot(btn.querySelector('[data-face-slot]'), emotion.imagePath, emotion.name);

    bindSafeTap(
      btn,
      () => {
        if (disabled) return;

        highlightChip(emotion.id);

        const audioPromise = playSoundOnSelect
          ? audioManager.playEmotion(emotion)
          : Promise.resolve({ status: 'skipped' });

        if (typeof onSelect === 'function') {
          onSelect(emotion, api, audioPromise);
        }
      },
      { cooldownMs: 180 }
    );

    buttons.set(emotion.id, btn);
    container.appendChild(btn);
  });

  function clearFeedbackClasses() {
    buttons.forEach((btn) => {
      btn.classList.remove('is-selected', 'is-correct', 'is-retry', 'is-highlighted');
      const oldBadge = btn.querySelector('.emotion-chip__badge');
      if (oldBadge) oldBadge.remove();
    });
  }

  function highlightChip(emotionId) {
    if (highlightTimer) clearTimeout(highlightTimer);
    buttons.forEach((btn) => btn.classList.remove('is-highlighted'));

    const target = buttons.get(emotionId);
    if (!target) return;
    target.classList.add('is-highlighted');

    highlightTimer = window.setTimeout(() => {
      target.classList.remove('is-highlighted');
      highlightTimer = null;
    }, 620);
  }

  const api = {
    element: container,

    setSelected(emotionId) {
      buttons.forEach((btn, id) => {
        btn.classList.toggle('is-selected', id === emotionId);
      });
    },

    markCorrect(emotionId) {
      clearFeedbackClasses();
      const target = buttons.get(emotionId);
      if (!target) return;
      target.classList.add('is-correct');
      const badge = document.createElement('span');
      badge.className = 'emotion-chip__badge';
      badge.innerHTML = uiIcon('check');
      target.appendChild(badge);
    },

    markRetry(emotionId) {
      const target = buttons.get(emotionId);
      if (!target) return;
      target.classList.remove('is-retry');
      void target.offsetWidth;
      target.classList.add('is-retry');
    },

    setDisabled(isDisabled) {
      disabled = Boolean(isDisabled);
      buttons.forEach((btn) => {
        btn.disabled = disabled;
      });
    },

    reset() {
      clearFeedbackClasses();
      this.setDisabled(false);
    },

    destroy() {
      if (highlightTimer) {
        clearTimeout(highlightTimer);
        highlightTimer = null;
      }
    },
  };

  return api;
}
