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
  const { soundEnabled } = sessionState.getState();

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
        ${uiIcon('arrowLeft')}
        <span>Mapa</span>
      </button>
      <span class="top-bar-pill">${zone ? `${zone.name} · Act. ${activity.id}` : `Act. ${activity.id}`}</span>
      <button type="button" class="btn-icon" data-action="toggle-sound" aria-label="Activar o silenciar sonido">
        ${uiIcon(soundEnabled ? 'volumeOn' : 'volumeOff')}
      </button>
    </header>
    <div class="activity-engine-root" data-engine-root></div>
  `;

  bindSafeTap(screen.querySelector('[data-action="back-map"]'), () => {
    audioManager.playSfx('tap');
    navigate('map');
  });

  const soundBtn = screen.querySelector('[data-action="toggle-sound"]');
  bindSafeTap(soundBtn, () => {
    const enabled = sessionState.toggleSound();
    audioManager.setMuted(!enabled);
    soundBtn.innerHTML = uiIcon(enabled ? 'volumeOn' : 'volumeOff');
    if (enabled) audioManager.playSfx('tap');
  }, { cooldownMs: 160 });

  container.appendChild(screen);

  const engineRoot = screen.querySelector('[data-engine-root]');
  const engine = new ActivityEngine({
    activity,
    container: engineRoot,
    onReturnToMap: () => navigate('map'),
    onNextActivity: (nextId) => navigate('activity', nextId),
  });
  engine.mount();

  return () => {
    engine.destroy();
    audioManager.stopAll();
  };
}
