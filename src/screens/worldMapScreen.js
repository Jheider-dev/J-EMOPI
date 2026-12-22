import { EMOTIONS, getEmotionById } from '../data/emotions.js';
import { appConfig } from '../data/appConfig.js';
import { ACTIVITIES } from '../data/activities.js';
import { audioManager } from '../services/audioManager.js';
import { sessionState } from '../state/sessionState.js';
import { renderMonsterVisual } from '../components/monsterIllustrations.js';
import { renderSnowLayerMarkup } from '../components/snowLayer.js';
import { uiIcon } from '../components/uiIcons.js';
import { bindSafeTap } from '../utils/touchGuard.js';

const BOARD_W = 360;
const BOARD_H = 1260;

const NODE_COORDS = [
  { id: 1, x: 162, y: 1178 },
  { id: 2, x: 238, y: 1082 },
  { id: 3, x: 196, y: 982 },
  { id: 4, x: 116, y: 882 },
  { id: 5, x: 158, y: 782 },
  { id: 6, x: 244, y: 682 },
  { id: 7, x: 208, y: 582 },
  { id: 8, x: 118, y: 482 },
  { id: 9, x: 132, y: 382 },
  { id: 10, x: 222, y: 282 },
  { id: 11, x: 242, y: 182 },
  { id: 12, x: 180, y: 84 },
];

function buildSmoothVerticalPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  const segments = [`M ${points[0].x} ${points[0].y}`];
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    segments.push(
      `C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x} ${p2.y}`
    );
  }
  return segments.join(' ');
}

const PATH_D = buildSmoothVerticalPath(NODE_COORDS);

const MONSTER_ANCHORS = [
  { emotionId: 'alegria', x: 64, y: 1126 },
  { emotionId: 'tristeza', x: 296, y: 926 },
  { emotionId: 'sorpresa', x: 64, y: 726 },
  { emotionId: 'miedo', x: 296, y: 526 },
  { emotionId: 'asco', x: 296, y: 380 },
  { emotionId: 'ira', x: 64, y: 148 },
];

const NODE_PALETTE = {
  alegria: { fill: '#FFC800', bevel: '#D4A000', ink: '#2B2D42', glow: 'rgba(255, 200, 0, 0.45)' },
  tristeza: { fill: '#1CB0F6', bevel: '#1489C4', ink: '#FFFFFF', glow: 'rgba(28, 176, 246, 0.45)' },
  sorpresa: { fill: '#FF9600', bevel: '#CC7800', ink: '#FFFFFF', glow: 'rgba(255, 150, 0, 0.45)' },
  miedo: { fill: '#9B6BFF', bevel: '#7542D9', ink: '#FFFFFF', glow: 'rgba(155, 107, 255, 0.45)' },
  asco: { fill: '#58CC02', bevel: '#46A302', ink: '#FFFFFF', glow: 'rgba(88, 204, 2, 0.45)' },
  ira: { fill: '#FF4B4B', bevel: '#CC3333', ink: '#FFFFFF', glow: 'rgba(255, 75, 75, 0.45)' },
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
          <stop offset="0%" stop-color="#FFE3E3"/>
          <stop offset="20%" stop-color="#D3F9D8"/>
          <stop offset="40%" stop-color="#E5DBFF"/>
          <stop offset="60%" stop-color="#FFE8CC"/>
          <stop offset="80%" stop-color="#D0EBFF"/>
          <stop offset="100%" stop-color="#FFF3BF"/>
        </linearGradient>
        <linearGradient id="emopiDashGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#C92A2A"/>
          <stop offset="20%" stop-color="#2B8A3E"/>
          <stop offset="40%" stop-color="#5F3DC4"/>
          <stop offset="60%" stop-color="#D9480F"/>
          <stop offset="80%" stop-color="#1971C2"/>
          <stop offset="100%" stop-color="#D99B00"/>
        </linearGradient>
      </defs>

      <!-- Ambientes suaves de las 6 zonas (de abajo hacia arriba: 1 Alegría -> 12 Ira) -->
      <ellipse cx="180" cy="134" rx="164" ry="88" fill="#FFE3E3" opacity="0.68"/>
      <ellipse cx="180" cy="332" rx="164" ry="88" fill="#EBFBEE" opacity="0.7"/>
      <ellipse cx="180" cy="532" rx="164" ry="88" fill="#F3F0FF" opacity="0.72"/>
      <ellipse cx="180" cy="732" rx="164" ry="88" fill="#FFF0DB" opacity="0.72"/>
      <ellipse cx="180" cy="932" rx="164" ry="88" fill="#E7F5FF" opacity="0.72"/>
      <ellipse cx="180" cy="1132" rx="164" ry="92" fill="#FFF6CC" opacity="0.74"/>

      <!-- Detalles decorativos vectoriales discretos -->
      <circle cx="294" cy="236" r="5" fill="#FF6B6B" opacity="0.45"/>
      <circle cx="62" cy="432" r="5" fill="#51CF66" opacity="0.45"/>
      <circle cx="298" cy="632" r="4.5" fill="#9775FA" opacity="0.45"/>
      <circle cx="62" cy="832" r="5" fill="#FF922B" opacity="0.45"/>
      <circle cx="298" cy="1032" r="4.5" fill="#4DABF7" opacity="0.45"/>
      <circle cx="68" cy="1214" r="5" fill="#FFD43B" opacity="0.5"/>

      <!-- Sombra sutil del camino -->
      <path
        d="${PATH_D}"
        fill="none"
        stroke="#EEF2F6"
        stroke-width="34"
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
        stroke-width="3.5"
        stroke-linecap="round"
        stroke-dasharray="8 12"
        opacity="0.58"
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
      ${isNext ? '<span class="path-node__halo" aria-hidden="true"></span><span class="path-node__now" aria-hidden="true">Ahora</span>' : ''}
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
      style="left: ${toPercent(x, BOARD_W)}; top: ${toPercent(y, BOARD_H)}; --monster-soft: ${emotion.softColor}; --monster-ring: ${emotion.color}; --emo-color: ${emotion.color};"
      aria-label="Escuchar emoción ${emotion.name}"
    >
      <span class="path-monster__art">
        ${renderMonsterVisual(emotion.id, emotion.monsterName)}
      </span>
    </button>
  `;
}

function runMapAnimations(screen) {
  const gsapLib = typeof window !== 'undefined' ? window.gsap : null;
  const reducedMotion =
    !appConfig.isSoftAnimationsEnabled() ||
    (typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);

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

function scrollToActiveNode(screen) {
  const viewport = screen.querySelector('.map-board-viewport');
  if (!viewport) return () => {};
  const targetNode =
    screen.querySelector('.path-node.is-next') ||
    screen.querySelector('[data-activity-id="12"]') ||
    screen.querySelector('[data-activity-id="1"]');
  if (!targetNode) return () => {};

  let raf1 = null;
  let raf2 = null;

  raf1 = requestAnimationFrame(() => {
    raf2 = requestAnimationFrame(() => {
      const viewportRect = viewport.getBoundingClientRect();
      const nodeRect = targetNode.getBoundingClientRect();
      const currentOffset = nodeRect.top - viewportRect.top + viewport.scrollTop;
      const desiredTop = currentOffset - viewport.clientHeight / 2 + nodeRect.height / 2;
      const maxScroll = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
      const clampedTop = Math.max(0, Math.min(maxScroll, desiredTop));

      const preStart = Math.max(0, Math.min(maxScroll, clampedTop - 96));
      viewport.scrollTop = preStart;

      if (typeof viewport.scrollTo === 'function') {
        viewport.scrollTo({ top: clampedTop, behavior: 'smooth' });
      } else {
        viewport.scrollTop = clampedTop;
      }
    });
  });

  return () => {
    if (raf1 !== null) cancelAnimationFrame(raf1);
    if (raf2 !== null) cancelAnimationFrame(raf2);
  };
}

export function renderWorldMapScreen({ container, navigate }) {
  const state = sessionState.getState();
  const completedCount = sessionState.getCompletedCount();
  const allCompleted = completedCount === 12;
  const nextActivityId = getNextActivityId();

  const screen = document.createElement('div');
  screen.className = 'screen map-screen has-snow-bg';
  screen.innerHTML = `
    ${renderSnowLayerMarkup({ enabled: true, variant: 'light', count: 16 })}
    <header class="map-header-card">
      <button type="button" class="map-brand-btn" data-action="go-home" aria-label="Volver a la portada">
        <span class="map-brand-badge" aria-hidden="true">${uiIcon('home', '', 18)}</span>
        <span class="map-brand-text">
          <strong>EMOPI</strong>
          <small>Inicio</small>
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

  bindSafeTap(screen.querySelector('[data-action="go-home"]'), () => {
    audioManager.playSfx('tap');
    navigate('welcome');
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
    openSessionModal({ screen, navigate, completedCount, soundBtn });
  });

  screen.querySelectorAll('[data-zone-monster]').forEach((btn) => {
    bindSafeTap(btn, () => {
      const zone = EMOTIONS.find((item) => item.id === btn.dataset.zoneMonster);
      if (!zone) return;
      btn.classList.remove('is-tapped');
      void btn.offsetWidth;
      btn.classList.add('is-tapped');
      window.setTimeout(() => btn.classList.remove('is-tapped'), 500);
      audioManager.playEmotion(zone);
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
  const cancelAutoScroll = scrollToActiveNode(screen);
  const cleanupAnimations = runMapAnimations(screen);

  return () => {
    cancelAutoScroll();
    cleanupAnimations();
    audioManager.stopAll();
  };
}

function openSessionModal({ screen, navigate, completedCount, soundBtn }) {
  const existing = screen.querySelector('[data-session-modal]');
  if (existing) existing.remove();

  let confirmResetMode = null;

  const backdrop = document.createElement('div');
  backdrop.className = 'session-modal-backdrop';
  backdrop.dataset.sessionModal = 'true';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'Ajustes y opciones de sesión');

  const close = () => {
    backdrop.remove();
  };

  const renderModal = () => {
    if (confirmResetMode) {
      const isFull = confirmResetMode === 'session';
      backdrop.innerHTML = `
        ${renderSnowLayerMarkup({ enabled: true, variant: 'modal', count: 12 })}
        <div class="session-modal-card">
          <h2>${isFull ? '¿Seguro que quieres iniciar una nueva sesión?' : '¿Seguro que quieres borrar el progreso?'}</h2>
          <p>
            ${
              isFull
                ? 'Se borrará el progreso actual (0/12) y volverás a la portada.'
                : 'Las estrellas de las 12 actividades volverán a 0/12 para practicar otra vez.'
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
        audioManager.stopAll();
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

    const { soundEnabled } = sessionState.getState();
    const { autoReadEnabled, softAnimationsEnabled, voiceSpeed } = appConfig.getSettings();

    backdrop.innerHTML = `
      ${renderSnowLayerMarkup({ enabled: true, variant: 'modal', count: 12 })}
      <div class="session-modal-card">
        <div class="session-modal-head">
          <h2>Ajustes y sesión</h2>
          <p>Progreso: ${completedCount} de 12 actividades completadas</p>
        </div>

        <div class="settings-list">
          <button
            type="button"
            class="setting-row"
            data-modal-action="toggle-sound"
            role="switch"
            aria-checked="${soundEnabled}"
          >
            <span class="setting-row__icon" aria-hidden="true">${uiIcon(soundEnabled ? 'volumeOn' : 'volumeOff', '', 18)}</span>
            <span class="setting-row__copy">
              <strong>Sonido general</strong>
              <small>Audio, efectos y videos</small>
            </span>
            <span class="setting-switch ${soundEnabled ? 'is-on' : ''}" aria-hidden="true">
              <span class="sr-only">${soundEnabled ? 'Activado' : 'Desactivado'}</span>
            </span>
          </button>

          <button
            type="button"
            class="setting-row"
            data-modal-action="toggle-autoread"
            role="switch"
            aria-checked="${autoReadEnabled}"
          >
            <span class="setting-row__icon" aria-hidden="true">${uiIcon('book', '', 18)}</span>
            <span class="setting-row__copy">
              <strong>Lectura automática</strong>
              <small>Narración y preguntas al entrar</small>
            </span>
            <span class="setting-switch ${autoReadEnabled ? 'is-on' : ''}" aria-hidden="true">
              <span class="sr-only">${autoReadEnabled ? 'Activado' : 'Desactivado'}</span>
            </span>
          </button>

          <button
            type="button"
            class="setting-row"
            data-modal-action="toggle-animations"
            role="switch"
            aria-checked="${softAnimationsEnabled}"
          >
            <span class="setting-row__icon" aria-hidden="true">${uiIcon('star', '', 18)}</span>
            <span class="setting-row__copy">
              <strong>Animaciones suaves</strong>
              <small>Movimiento continuo de monstruos</small>
            </span>
            <span class="setting-switch ${softAnimationsEnabled ? 'is-on' : ''}" aria-hidden="true">
              <span class="sr-only">${softAnimationsEnabled ? 'Activado' : 'Desactivado'}</span>
            </span>
          </button>

          <div class="setting-row setting-row--static">
            <span class="setting-row__icon" aria-hidden="true">${uiIcon('sliders', '', 18)}</span>
            <span class="setting-row__copy">
              <strong>Velocidad de voz</strong>
              <small>Ritmo de narración</small>
            </span>
            <div class="setting-segmented" role="group" aria-label="Velocidad de voz">
              <button
                type="button"
                class="setting-seg-btn ${voiceSpeed === 'normal' ? 'is-active' : ''}"
                data-voice-speed="normal"
                aria-pressed="${voiceSpeed === 'normal'}"
              >Normal</button>
              <button
                type="button"
                class="setting-seg-btn ${voiceSpeed === 'slow' ? 'is-active' : ''}"
                data-voice-speed="slow"
                aria-pressed="${voiceSpeed === 'slow'}"
              >Pausada</button>
            </div>
          </div>
        </div>

        <div class="session-modal-actions">
          <button type="button" class="btn btn-secondary btn-compact btn-block" data-modal-action="replay-welcome-story">
            ${uiIcon('play', '', 17)}
            <span>Reproducir cuento de bienvenida</span>
          </button>

          <div class="session-modal-danger-row">
            <button
              type="button"
              class="btn btn-danger-soft btn-compact"
              data-modal-action="ask-reset-progress"
              ${completedCount === 0 ? 'disabled' : ''}
            >
              ${uiIcon('repeat', '', 16)}
              <span>Reiniciar (0/12)</span>
            </button>
            <button type="button" class="btn btn-danger-soft btn-compact" data-modal-action="ask-reset-session">
              ${uiIcon('home', '', 16)}
              <span>Nueva sesión</span>
            </button>
          </div>

          <button type="button" class="btn btn-primary btn-compact btn-block" data-modal-action="close">
            Cerrar
          </button>
        </div>
      </div>
    `;

    bindSafeTap(backdrop.querySelector('[data-modal-action="toggle-sound"]'), () => {
      const enabled = sessionState.toggleSound();
      audioManager.setMuted(!enabled);
      if (soundBtn) {
        soundBtn.innerHTML = uiIcon(enabled ? 'volumeOn' : 'volumeOff', '', 18);
      }
      if (enabled) audioManager.playSfx('tap');
      renderModal();
    }, { cooldownMs: 140 });

    bindSafeTap(backdrop.querySelector('[data-modal-action="toggle-autoread"]'), () => {
      const enabled = appConfig.toggleAutoRead();
      if (!enabled) {
        audioManager.stopVoice();
      }
      audioManager.playSfx('tap');
      renderModal();
    }, { cooldownMs: 140 });

    bindSafeTap(backdrop.querySelector('[data-modal-action="toggle-animations"]'), () => {
      appConfig.toggleSoftAnimations();
      audioManager.playSfx('tap');
      renderModal();
    }, { cooldownMs: 140 });

    backdrop.querySelectorAll('[data-voice-speed]').forEach((btn) => {
      bindSafeTap(btn, () => {
        const nextSpeed = btn.dataset.voiceSpeed;
        if (!nextSpeed) return;
        appConfig.setVoiceSpeed(nextSpeed);
        audioManager.playSfx('tap');
        renderModal();
      }, { cooldownMs: 140 });
    });

    bindSafeTap(backdrop.querySelector('[data-modal-action="replay-welcome-story"]'), () => {
      audioManager.stopAll();
      audioManager.playSfx('tap');
      close();
      navigate('intro');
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
