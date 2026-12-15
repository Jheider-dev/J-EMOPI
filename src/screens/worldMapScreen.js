import { EMOTIONS, getEmotionById } from '../data/emotions.js';
import { ASSETS_CONFIG } from '../data/assetsConfig.js';
import { appConfig } from '../data/appConfig.js';
import { ACTIVITIES } from '../data/activities.js';
import { audioManager } from '../services/audioManager.js';
import { clearMediaCache, hydrateImageSlot } from '../services/mediaLoader.js';
import { sessionState } from '../state/sessionState.js';
import { getAvatarSvg, getMonsterSvg } from '../components/monsterIllustrations.js';
import { uiIcon } from '../components/uiIcons.js';
import { bindSafeTap } from '../utils/touchGuard.js';

const BOARD_W = 360;
const BOARD_H = 568;

const PATH_D = [
  'M 90 50',
  'C 150 40, 204 54, 258 62',
  'C 326 72, 328 136, 250 146',
  'C 198 152, 148 152, 96 158',
  'C 32 166, 34 232, 106 240',
  'C 158 246, 206 246, 258 252',
  'C 326 260, 328 326, 250 334',
  'C 198 340, 148 340, 96 346',
  'C 32 354, 34 420, 106 428',
  'C 158 434, 206 434, 258 440',
  'C 326 448, 324 510, 248 518',
  'C 196 524, 148 524, 98 526',
].join(' ');

const NODE_COORDS = [
  { id: 1, x: 90, y: 50 },
  { id: 2, x: 258, y: 62 },
  { id: 3, x: 250, y: 146 },
  { id: 4, x: 96, y: 158 },
  { id: 5, x: 106, y: 240 },
  { id: 6, x: 258, y: 252 },
  { id: 7, x: 250, y: 334 },
  { id: 8, x: 96, y: 346 },
  { id: 9, x: 106, y: 428 },
  { id: 10, x: 258, y: 440 },
  { id: 11, x: 248, y: 518 },
  { id: 12, x: 98, y: 526 },
];

const MONSTER_ANCHORS = [
  { emotionId: 'alegria', x: 34, y: 50 },
  { emotionId: 'tristeza', x: 326, y: 196 },
  { emotionId: 'sorpresa', x: 34, y: 290 },
  { emotionId: 'miedo', x: 326, y: 384 },
  { emotionId: 'asco', x: 34, y: 476 },
  { emotionId: 'ira', x: 322, y: 522 },
];

const NODE_PALETTE = {
  alegria: { fill: '#FFD43B', bevel: '#D99B00', ink: '#2B2A4C', glow: 'rgba(255, 212, 59, 0.52)' },
  tristeza: { fill: '#4DABF7', bevel: '#1971C2', ink: '#FFFFFF', glow: 'rgba(77, 171, 247, 0.5)' },
  sorpresa: { fill: '#FF922B', bevel: '#D9480F', ink: '#FFFFFF', glow: 'rgba(255, 146, 43, 0.5)' },
  miedo: { fill: '#9775FA', bevel: '#5F3DC4', ink: '#FFFFFF', glow: 'rgba(151, 117, 250, 0.5)' },
  asco: { fill: '#40C057', bevel: '#2B8A3E', ink: '#FFFFFF', glow: 'rgba(64, 192, 87, 0.5)' },
  ira: { fill: '#FF6B6B', bevel: '#C92A2A', ink: '#FFFFFF', glow: 'rgba(255, 107, 107, 0.5)' },
};

function getNextActivityId() {
  for (let id = 1; id <= 12; id += 1) {
    if (!sessionState.isActivityCompleted(id)) return id;
  }
  return null;
}

function toPercent(value, total) {
  return `${((value / total) * 100).toFixed(3)}%`;
}

function buildBoardBackdropSvg() {
  return `
    <svg
      class="map-trail-svg"
      viewBox="0 0 ${BOARD_W} ${BOARD_H}"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="emopiRoadGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFF3BF"/>
          <stop offset="20%" stop-color="#D0EBFF"/>
          <stop offset="40%" stop-color="#FFE8CC"/>
          <stop offset="60%" stop-color="#E5DBFF"/>
          <stop offset="80%" stop-color="#D3F9D8"/>
          <stop offset="100%" stop-color="#FFE3E3"/>
        </linearGradient>
        <linearGradient id="emopiDashGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#D99B00"/>
          <stop offset="20%" stop-color="#1971C2"/>
          <stop offset="40%" stop-color="#D9480F"/>
          <stop offset="60%" stop-color="#5F3DC4"/>
          <stop offset="80%" stop-color="#2B8A3E"/>
          <stop offset="100%" stop-color="#C92A2A"/>
        </linearGradient>
      </defs>

      <!-- Ambientes suaves de las 6 zonas -->
      <ellipse cx="180" cy="56" rx="164" ry="44" fill="#FFF6CC" opacity="0.72"/>
      <ellipse cx="180" cy="150" rx="164" ry="44" fill="#E7F5FF" opacity="0.72"/>
      <ellipse cx="180" cy="244" rx="164" ry="44" fill="#FFF0DB" opacity="0.72"/>
      <ellipse cx="180" cy="338" rx="164" ry="44" fill="#F3F0FF" opacity="0.72"/>
      <ellipse cx="180" cy="432" rx="164" ry="44" fill="#EBFBEE" opacity="0.72"/>
      <ellipse cx="180" cy="522" rx="164" ry="40" fill="#FFE3E3" opacity="0.72"/>

      <!-- Detalles decorativos vectoriales discretos -->
      <circle cx="176" cy="100" r="5" fill="#FFD43B" opacity="0.45"/>
      <circle cx="192" cy="196" r="4.5" fill="#4DABF7" opacity="0.45"/>
      <circle cx="172" cy="292" r="5" fill="#FF922B" opacity="0.45"/>
      <circle cx="190" cy="386" r="4.5" fill="#9775FA" opacity="0.45"/>
      <circle cx="176" cy="478" r="5" fill="#51CF66" opacity="0.45"/>

      <!-- Sombra del camino -->
      <path
        d="${PATH_D}"
        fill="none"
        stroke="rgba(43, 42, 76, 0.10)"
        stroke-width="34"
        stroke-linecap="round"
        stroke-linejoin="round"
        transform="translate(0 5)"
      />

      <!-- Borde blanco del sendero -->
      <path
        d="${PATH_D}"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="30"
        stroke-linecap="round"
        stroke-linejoin="round"
      />

      <!-- Cuerpo degradado suave del sendero -->
      <path
        class="map-trail-body"
        d="${PATH_D}"
        fill="none"
        stroke="url(#emopiRoadGrad)"
        stroke-width="22"
        stroke-linecap="round"
        stroke-linejoin="round"
      />

      <!-- Linea punteada central animada -->
      <path
        class="map-trail-dash"
        d="${PATH_D}"
        fill="none"
        stroke="url(#emopiDashGrad)"
        stroke-width="3.6"
        stroke-linecap="round"
        stroke-dasharray="7 11"
        opacity="0.65"
      />
    </svg>
  `;
}

function renderPathNode({ id, x, y }, nextActivityId) {
  const activity = ACTIVITIES.find((item) => item.id === id);
  if (!activity) return '';
  const emotion = getEmotionById(activity.zoneId);
  const palette = NODE_PALETTE[activity.zoneId] || NODE_PALETTE.alegria;
  const done = sessionState.isActivityCompleted(id);
  const isNext = nextActivityId === id;

  const stateClasses = [
    'path-node',
    done ? 'is-completed' : '',
    isNext ? 'is-next' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const ariaStatus = done
    ? 'completada, tocar para repetir'
    : isNext
      ? 'siguiente recomendada'
      : 'disponible';

  return `
    <button
      type="button"
      class="${stateClasses}"
      data-activity-id="${id}"
      style="
        left: ${toPercent(x, BOARD_W)};
        top: ${toPercent(y, BOARD_H)};
        --node-fill: ${palette.fill};
        --node-bevel: ${palette.bevel};
        --node-ink: ${palette.ink};
        --node-glow: ${palette.glow};
      "
      aria-label="Actividad ${id}, ${emotion ? emotion.name : ''}: ${activity.title} (${ariaStatus})"
    >
      ${isNext ? '<span class="path-node__halo" aria-hidden="true"></span>' : ''}
      <span class="path-node__num">${id}</span>
      ${done ? `<span class="path-node__check" aria-hidden="true">${uiIcon('check', '', 11)}</span>` : ''}
    </button>
  `;
}

function renderMonsterAnchor({ emotionId, x, y }) {
  const emotion = getEmotionById(emotionId);
  if (!emotion) return '';

  return `
    <button
      type="button"
      class="path-monster"
      data-zone-monster="${emotion.id}"
      style="left: ${toPercent(x, BOARD_W)}; top: ${toPercent(y, BOARD_H)}; --monster-soft: ${emotion.softColor}; --monster-ring: ${emotion.color};"
      aria-label="Escuchar emoción ${emotion.name}"
    >
      <span class="path-monster__art" data-monster-art="${emotion.id}">
        ${getMonsterSvg(emotion.id)}
      </span>
    </button>
  `;
}

function runMapAnimations(screen) {
  const gsapLib = typeof window !== 'undefined' ? window.gsap : null;
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!gsapLib || reducedMotion) return () => {};

  const nodes = screen.querySelectorAll('.path-node');
  const monsters = screen.querySelectorAll('.path-monster');
  const nextNode = screen.querySelector('.path-node.is-next');
  const roadBody = screen.querySelector('.map-trail-body');

  const tweens = [];

  if (roadBody && typeof roadBody.getTotalLength === 'function') {
    const len = roadBody.getTotalLength();
    gsapLib.set(roadBody, { strokeDasharray: len, strokeDashoffset: len });
    tweens.push(
      gsapLib.to(roadBody, {
        strokeDashoffset: 0,
        duration: 0.9,
        ease: 'power2.out',
        onComplete: () => {
          roadBody.style.strokeDasharray = '';
          roadBody.style.strokeDashoffset = '';
        },
      })
    );
  }

  tweens.push(
    gsapLib.fromTo(
      nodes,
      { xPercent: -50, yPercent: -50, scale: 0.72, opacity: 0 },
      {
        xPercent: -50,
        yPercent: -50,
        scale: 1,
        opacity: 1,
        duration: 0.42,
        stagger: 0.04,
        ease: 'back.out(1.7)',
      }
    )
  );

  tweens.push(
    gsapLib.fromTo(
      monsters,
      { xPercent: -50, yPercent: -50, scale: 0.78, opacity: 0 },
      {
        xPercent: -50,
        yPercent: -50,
        scale: 1,
        opacity: 1,
        duration: 0.45,
        stagger: 0.06,
        delay: 0.14,
        ease: 'back.out(1.6)',
      }
    )
  );

  if (nextNode) {
    tweens.push(
      gsapLib.to(nextNode, {
        xPercent: -50,
        yPercent: -50,
        y: -4,
        duration: 1.05,
        delay: 0.65,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    );
  }

  return () => {
    tweens.forEach((t) => {
      if (t && typeof t.kill === 'function') t.kill();
    });
    gsapLib.killTweensOf(nodes);
    gsapLib.killTweensOf(monsters);
    if (roadBody) gsapLib.killTweensOf(roadBody);
  };
}

export function renderWorldMapScreen({ container, navigate }) {
  const state = sessionState.getState();
  const avatarId = state.avatar || 'nino';
  const avatarLabel = avatarId === 'nina' ? 'Exploradora' : 'Explorador';
  const completedCount = sessionState.getCompletedCount();
  const allCompleted = completedCount === 12;
  const nextActivityId = getNextActivityId();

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

    <section class="map-board-viewport" aria-label="Camino de las 12 actividades de emociones">
      <div class="map-board-canvas">
        ${buildBoardBackdropSvg()}
        ${MONSTER_ANCHORS.map((anchor) => renderMonsterAnchor(anchor)).join('')}
        ${NODE_COORDS.map((coord) => renderPathNode(coord, nextActivityId)).join('')}
      </div>
    </section>
  `;

  hydrateImageSlot(
    screen.querySelector('[data-avatar-slot]'),
    ASSETS_CONFIG.images.avatars[avatarId],
    avatarLabel
  );

  EMOTIONS.forEach((zone) => {
    const slot = screen.querySelector(`[data-monster-art="${zone.id}"]`);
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
  const cleanupAnimations = runMapAnimations(screen);

  return () => {
    cleanupAnimations();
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
