import { EMOTIONS } from '../data/emotions.js';
import { ASSETS_CONFIG } from '../data/assetsConfig.js';
import { appConfig } from '../data/appConfig.js';
import { getActivitiesByZone } from '../data/activities.js';
import { audioManager } from '../services/audioManager.js';
import { clearMediaCache, hydrateImageSlot } from '../services/mediaLoader.js';
import { sessionState } from '../state/sessionState.js';
import { getAvatarSvg, getMonsterSvg } from '../components/monsterIllustrations.js';
import { uiIcon } from '../components/uiIcons.js';
import { bindSafeTap } from '../utils/touchGuard.js';

export function renderWorldMapScreen({ container, navigate }) {
  const state = sessionState.getState();
  const avatarId = state.avatar || 'nino';
  const avatarLabel = avatarId === 'nina' ? 'Exploradora' : 'Explorador';
  const completedCount = sessionState.getCompletedCount();
  const allCompleted = completedCount === 12;

  const screen = document.createElement('div');
  screen.className = 'screen map-screen';
  screen.innerHTML = `
    <header class="map-header-card">
      <button type="button" class="map-avatar-btn" data-action="change-avatar" aria-label="Cambiar personaje">
        <span class="map-avatar-mini" data-avatar-slot>${getAvatarSvg(avatarId)}</span>
        <span class="map-avatar-text">
          <strong>${avatarLabel}</strong>
          <small>Cambiar</small>
        </span>
      </button>

      <div class="map-header-controls">
        <span class="map-progress-pill" aria-label="Progreso de actividades">
          ${uiIcon(allCompleted ? 'trophy' : 'star', 'ui-icon--star', 16)}
          <span>${completedCount}/12</span>
        </span>
        <button type="button" class="btn-icon map-icon-btn" data-action="revisit-intro" aria-label="Ver los 6 monstruos">
          ${uiIcon('book', '', 18)}
        </button>
        <button type="button" class="btn-icon map-icon-btn" data-action="toggle-sound" aria-label="Activar o silenciar sonido">
          ${uiIcon(state.soundEnabled ? 'volumeOn' : 'volumeOff', '', 18)}
        </button>
        <button type="button" class="btn-icon map-icon-btn" data-action="session-menu" aria-label="Opciones de sesión y reinicio">
          ${uiIcon('settings', '', 18)}
        </button>
      </div>
    </header>

    <section class="map-title-block">
      <h1>El mundo de las seis emociones</h1>
    </section>

    <section class="world-zones-path" aria-label="Mapa de las 6 zonas emocionales">
      ${EMOTIONS.map((zone) => renderZoneStrip(zone)).join('')}
    </section>
  `;

  hydrateImageSlot(
    screen.querySelector('[data-avatar-slot]'),
    ASSETS_CONFIG.images.avatars[avatarId],
    avatarLabel
  );

  EMOTIONS.forEach((zone) => {
    const slot = screen.querySelector(`[data-zone-monster="${zone.id}"]`);
    hydrateImageSlot(slot, zone.imagePath, zone.monsterName);
  });

  bindSafeTap(screen.querySelector('[data-action="change-avatar"]'), () => {
    audioManager.playSfx('tap');
    navigate('avatar');
  });

  const soundBtn = screen.querySelector('[data-action="toggle-sound"]');
  bindSafeTap(soundBtn, () => {
    const enabled = sessionState.toggleSound();
    audioManager.setMuted(!enabled);
    soundBtn.innerHTML = uiIcon(enabled ? 'volumeOn' : 'volumeOff', '', 18);
    if (enabled) audioManager.playSfx('tap');
  }, { cooldownMs: 160 });

  bindSafeTap(screen.querySelector('[data-action="revisit-intro"]'), () => {
    audioManager.playSfx('tap');
    navigate('intro');
  });

  bindSafeTap(screen.querySelector('[data-action="session-menu"]'), () => {
    audioManager.playSfx('tap');
    openSessionModal({ screen, navigate, completedCount });
  });

  screen.querySelectorAll('[data-zone-monster]').forEach((btn) => {
    bindSafeTap(btn, () => {
      const zone = EMOTIONS.find((item) => item.id === btn.dataset.zoneMonster);
      if (zone) audioManager.playEmotion(zone);
    });
  });

  screen.querySelectorAll('[data-activity-id]').forEach((nodeBtn) => {
    bindSafeTap(nodeBtn, () => {
      const activityId = Number(nodeBtn.dataset.activityId);
      audioManager.playSfx('tap');
      navigate('activity', activityId);
    });
  });

  container.appendChild(screen);

  return () => {
    audioManager.stopAll();
  };
}

function openSessionModal({ screen, navigate, completedCount }) {
  const existing = screen.querySelector('[data-session-modal]');
  if (existing) existing.remove();

  let confirmResetMode = null;

  const backdrop = document.createElement('div');
  backdrop.className = 'session-modal-backdrop';
  backdrop.dataset.sessionModal = 'true';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'Opciones de sesión');

  const close = () => {
    backdrop.remove();
  };

  const renderModal = () => {
    if (confirmResetMode) {
      const isFull = confirmResetMode === 'session';
      backdrop.innerHTML = `
        <div class="session-modal-card">
          <h2>${isFull ? '¿Iniciar nueva sesión?' : '¿Reiniciar las estrellas?'}</h2>
          <p>
            ${
              isFull
                ? 'Se borrará el progreso actual y volverás a la portada para elegir personaje.'
                : 'Las actividades volverán a 0/12 para practicar todo otra vez.'
            }
          </p>
          <div class="session-modal-actions">
            <button type="button" class="btn btn-danger-soft btn-block" data-modal-action="confirm-reset">
              ${uiIcon('check')}
              <span>Sí, confirmar</span>
            </button>
            <button type="button" class="btn btn-secondary btn-block" data-modal-action="cancel-confirm">
              Cancelar
            </button>
          </div>
        </div>
      `;

      bindSafeTap(backdrop.querySelector('[data-modal-action="confirm-reset"]'), () => {
        audioManager.playSfx('tap');
        close();
        if (isFull) {
          sessionState.resetSession();
          navigate('welcome');
        } else {
          sessionState.resetProgress();
          navigate('map');
        }
      });

      bindSafeTap(backdrop.querySelector('[data-modal-action="cancel-confirm"]'), () => {
        audioManager.playSfx('tap');
        confirmResetMode = null;
        renderModal();
      });
      return;
    }

    const isDemo = appConfig.isDemoMode();
    backdrop.innerHTML = `
      <div class="session-modal-card">
        <h2>Opciones de sesión</h2>
        <p>Progreso actual: ${completedCount} de 12 actividades completadas. Puedes entrar libremente a cualquier actividad.</p>
        <div class="session-modal-actions">
          <button type="button" class="btn btn-secondary btn-block" data-modal-action="switch-avatar">
            ${uiIcon('user')}
            <span>Cambiar personaje</span>
          </button>
          <button type="button" class="btn btn-secondary btn-block demo-toggle-btn ${isDemo ? 'is-active' : ''}" data-modal-action="toggle-demo">
            ${uiIcon('sliders')}
            <span>Modo demo / placeholders: ${isDemo ? 'ON' : 'OFF'}</span>
          </button>
          <button
            type="button"
            class="btn btn-danger-soft btn-block"
            data-modal-action="ask-reset-progress"
            ${completedCount === 0 ? 'disabled' : ''}
          >
            ${uiIcon('repeat')}
            <span>Reiniciar estrellas (0/12)</span>
          </button>
          <button type="button" class="btn btn-danger-soft btn-block" data-modal-action="ask-reset-session">
            ${uiIcon('home')}
            <span>Nueva sesión desde portada</span>
          </button>
          <button type="button" class="btn btn-primary btn-block" data-modal-action="close">
            Cerrar
          </button>
        </div>
      </div>
    `;

    bindSafeTap(backdrop.querySelector('[data-modal-action="switch-avatar"]'), () => {
      audioManager.playSfx('tap');
      close();
      navigate('avatar');
    });

    bindSafeTap(backdrop.querySelector('[data-modal-action="toggle-demo"]'), () => {
      audioManager.playSfx('tap');
      appConfig.toggleDemoMode();
      clearMediaCache();
      audioManager.resetAssetCache();
      close();
      navigate('map');
    });

    bindSafeTap(backdrop.querySelector('[data-modal-action="ask-reset-progress"]'), () => {
      audioManager.playSfx('tap');
      confirmResetMode = 'progress';
      renderModal();
    });

    bindSafeTap(backdrop.querySelector('[data-modal-action="ask-reset-session"]'), () => {
      audioManager.playSfx('tap');
      confirmResetMode = 'session';
      renderModal();
    });

    bindSafeTap(backdrop.querySelector('[data-modal-action="close"]'), () => {
      audioManager.playSfx('tap');
      close();
    });
  };

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) close();
  });

  renderModal();
  screen.appendChild(backdrop);
}

function renderZoneStrip(zone) {
  const zoneActivities = getActivitiesByZone(zone.id);
  const completedInZone = zoneActivities.filter((act) =>
    sessionState.isActivityCompleted(act.id)
  ).length;
  const zoneDone = sessionState.isZoneCompleted(zone.activityIds);

  return `
    <article
      class="zone-strip ${zoneDone ? 'is-zone-done' : ''}"
      style="--zone-color: ${zone.color}; --zone-dark: ${zone.darkColor}; --zone-soft: ${zone.softColor};"
    >
      <div class="zone-strip__identity">
        <button
          type="button"
          class="zone-strip__monster"
          data-zone-monster="${zone.id}"
          aria-label="Escuchar emoción ${zone.name}"
        >
          ${getMonsterSvg(zone.id)}
        </button>
        <div class="zone-strip__text">
          <h2 class="zone-strip__name">${zone.zoneTitle}</h2>
          <p class="zone-strip__sub">
            ${zone.monsterName} · ${zoneDone ? 'Zona completa' : `${completedInZone}/2 completadas`}
          </p>
        </div>
      </div>

      <div class="zone-strip__nodes">
        ${zoneActivities
          .map((activity) => {
            const done = sessionState.isActivityCompleted(activity.id);
            return `
              <button
                type="button"
                class="activity-dot ${done ? 'is-completed' : ''}"
                data-activity-id="${activity.id}"
                aria-label="Actividad ${activity.id}: ${activity.title}${done ? ' (completada, tocar para repetir)' : ''}"
              >
                <span>${activity.id}</span>
                ${done ? `<span class="activity-dot__check" aria-hidden="true">${uiIcon('check')}</span>` : ''}
              </button>
            `;
          })
          .join('')}
      </div>
    </article>
  `;
}
