import { getActivityById } from '../data/activities.js';
import { getEmotionById } from '../data/emotions.js';
import { audioManager } from '../services/audioManager.js';
import { sessionState } from '../state/sessionState.js';
import { ActivityEngine } from '../engine/activityEngine.js';
import { uiIcon } from '../components/uiIcons.js';
import { bindSafeTap } from '../utils/touchGuard.js';

export function renderActivityScreen({ container, activityId, navigate }) {
  const activity = getActivityById(activityId);
  if (!activity) {
    navigate('map');
    return () => {};
  }

  const zone = getEmotionById(activity.zoneId);

  const screen = document.createElement('div');
  screen.className = 'screen activity-screen';
  if (zone) {
    screen.style.setProperty('--zone-color', zone.color);
    screen.style.setProperty('--zone-dark', zone.darkColor);
    screen.style.setProperty('--zone-soft', zone.softColor);
  }

  screen.innerHTML = `
    <header class="top-bar">
      <button type="button" class="btn btn-secondary btn-compact" data-action="back-map">
        ${uiIcon('arrowLeft', '', 18)}
        <span>Mapa</span>
      </button>
      <span class="top-bar-pill" data-activity-header-pill>Actividad ${activity.id}</span>
      <button type="button" class="btn-icon" data-action="replay-header-audio" aria-label="Repetir lectura en voz alta">
        ${uiIcon('volumeOn', '', 18)}
      </button>
    </header>
    <div class="activity-engine-root" data-engine-root></div>
  `;

  bindSafeTap(screen.querySelector('[data-action="back-map"]'), () => {
    audioManager.playSfx('tap');
    navigate('map');
  });

  container.appendChild(screen);

  const headerPill = screen.querySelector('[data-activity-header-pill]');
  const setEmotionRevealed = (revealed) => {
    const show = Boolean(revealed);
    screen.classList.toggle('is-emotion-revealed', show);
    if (headerPill) {
      headerPill.textContent = show && zone ? `${zone.name} · Act. ${activity.id}` : `Actividad ${activity.id}`;
    }
  };

  const engineRoot = screen.querySelector('[data-engine-root]');
  let preserveVoiceOnExit = false;
  const engine = new ActivityEngine({
    activity,
    container: engineRoot,
    onRevealEmotion: setEmotionRevealed,
    onReturnToMap: (opts = {}) => {
      preserveVoiceOnExit = Boolean(opts.preserveVoice);
      navigate('map', null, opts);
    },
    onNextActivity: (nextId) => navigate('activity', nextId),
  });

  try {
    engine.mount();
  } catch (err) {
    console.error('[EMOPI] Error al montar actividad:', err);
    engine.renderErrorFallback();
  }

  bindSafeTap(screen.querySelector('[data-action="replay-header-audio"]'), () => {
    if (!sessionState.getState().soundEnabled) {
      sessionState.toggleSound();
      audioManager.setMuted(false);
    }
    audioManager.playSfx('tap');
    engine.replayCurrentAudio();
  }, { cooldownMs: 180 });

  return () => {
    engine.destroy({ preserveVoice: preserveVoiceOnExit });
    if (!preserveVoiceOnExit) {
      audioManager.stopAll();
    }
  };
}
