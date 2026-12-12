import { ASSETS_CONFIG } from '../data/assetsConfig.js';
import { audioManager } from '../services/audioManager.js';
import { hydrateImageSlot } from '../services/mediaLoader.js';
import { sessionState } from '../state/sessionState.js';
import { getAvatarSvg } from '../components/monsterIllustrations.js';
import { uiIcon } from '../components/uiIcons.js';
import { bindSafeTap } from '../utils/touchGuard.js';

const AVATAR_OPTIONS = [
  {
    id: 'nino',
    label: 'Niño',
    bg: '#D0EBFF',
    imagePath: ASSETS_CONFIG.images.avatars.nino,
    voiceSrc: ASSETS_CONFIG.audio.voices.avatarNino,
    voiceText: '¡Elegiste al personaje Niño! ¡Qué gran explorador!',
  },
  {
    id: 'nina',
    label: 'Niña',
    bg: '#FFE3EC',
    imagePath: ASSETS_CONFIG.images.avatars.nina,
    voiceSrc: ASSETS_CONFIG.audio.voices.avatarNina,
    voiceText: '¡Elegiste al personaje Niña! ¡Qué gran exploradora!',
  },
];

export function renderAvatarScreen({ container, navigate }) {
  let selectedAvatar = sessionState.getState().avatar;

  const screen = document.createElement('div');
  screen.className = 'screen avatar-screen';
  screen.innerHTML = `
    <header class="top-bar">
      <button type="button" class="btn-icon" data-action="back" aria-label="Volver a la portada">
        ${uiIcon('arrowLeft')}
      </button>
      <span class="top-bar-pill">Paso 1 de 2 · Tu personaje</span>
      <span style="width: 42px; flex-shrink: 0;"></span>
    </header>

    <section class="avatar-header">
      <h1>¿Con quién quieres jugar hoy?</h1>
      <p>Toca tu personaje favorito para empezar.</p>
    </section>

    <section class="avatar-grid" role="radiogroup" aria-label="Selector de personaje">
      ${AVATAR_OPTIONS.map(
        (option) => `
          <button
            type="button"
            class="avatar-card ${selectedAvatar === option.id ? 'is-selected' : ''}"
            data-avatar-id="${option.id}"
            role="radio"
            aria-checked="${selectedAvatar === option.id}"
          >
            <div class="avatar-figure" data-avatar-img="${option.id}" style="--avatar-bg: ${option.bg};">
              ${getAvatarSvg(option.id)}
            </div>
            <span class="avatar-label">${option.label}</span>
            <span class="avatar-check">${selectedAvatar === option.id ? 'Elegido' : 'Tocar'}</span>
            <span class="asset-placeholder-tag">${option.imagePath}</span>
          </button>
        `
      ).join('')}
    </section>

    <footer style="flex-shrink: 0;">
      <button
        type="button"
        class="btn btn-primary btn-block"
        data-action="continue"
        ${selectedAvatar ? '' : 'disabled'}
      >
        <span>Conocer a los 6 Monstruos</span>
        ${uiIcon('arrowRight')}
      </button>
    </footer>
  `;

  AVATAR_OPTIONS.forEach((option) => {
    hydrateImageSlot(
      screen.querySelector(`[data-avatar-img="${option.id}"]`),
      option.imagePath,
      option.label
    );
  });

  const continueBtn = screen.querySelector('[data-action="continue"]');
  const cards = screen.querySelectorAll('[data-avatar-id]');

  function updateSelection(avatarId) {
    selectedAvatar = avatarId;
    sessionState.setAvatar(avatarId);

    cards.forEach((card) => {
      const isMatch = card.dataset.avatarId === avatarId;
      card.classList.toggle('is-selected', isMatch);
      card.setAttribute('aria-checked', String(isMatch));
      const checkEl = card.querySelector('.avatar-check');
      if (checkEl) checkEl.textContent = isMatch ? 'Elegido' : 'Tocar';
    });

    continueBtn.disabled = false;
  }

  cards.forEach((card) => {
    bindSafeTap(card, () => {
      const option = AVATAR_OPTIONS.find((item) => item.id === card.dataset.avatarId);
      if (!option) return;
      updateSelection(option.id);
      audioManager.playSfx('tap');
      audioManager.playVoice({
        src: option.voiceSrc,
        label: option.voiceText,
        durationMs: 2200,
      });
    }, { cooldownMs: 160 });
  });

  bindSafeTap(screen.querySelector('[data-action="back"]'), () => {
    audioManager.playSfx('tap');
    navigate('welcome');
  });

  bindSafeTap(continueBtn, () => {
    if (!selectedAvatar) return;
    audioManager.playSfx('success');
    navigate('intro');
  });

  container.appendChild(screen);

  return () => {
    audioManager.stopAll();
  };
}
