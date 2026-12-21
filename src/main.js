import { sessionState } from './state/sessionState.js';
import { appConfig } from './data/appConfig.js';
import { audioManager } from './services/audioManager.js';
import { mountAudioIndicator } from './components/audioIndicator.js';
import { registerAllSpecialMechanics } from './engine/specialMechanics.js';
import { installTouchPolish } from './utils/touchGuard.js';
import { renderWelcomeScreen } from './screens/welcomeScreen.js';
import { renderIntroMonstersScreen } from './screens/introMonstersScreen.js';
import { renderWorldMapScreen } from './screens/worldMapScreen.js';
import { renderActivityScreen } from './screens/activityScreen.js';

const SCREEN_RENDERERS = {
  welcome: renderWelcomeScreen,
  intro: renderIntroMonstersScreen,
  map: renderWorldMapScreen,
  activity: renderActivityScreen,
};

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const { protocol, hostname } = window.location;
  const isLocalDev = hostname === 'localhost' || hostname === '127.0.0.1';

  if (isLocalDev) {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((reg) => reg.unregister());
    });
    if ('caches' in window) {
      caches.keys().then((keys) => keys.forEach((k) => caches.delete(k)));
    }
    return;
  }

  if (protocol !== 'https:') return;
  if (window.Capacitor && window.Capacitor.isNativePlatform?.()) return;

  navigator.serviceWorker.register('./sw.js').catch(() => {
    // Registro opcional para PWA
  });
}

function syncMotionPreference(settings) {
  const softEnabled = settings ? settings.softAnimationsEnabled : appConfig.isSoftAnimationsEnabled();
  document.body.classList.toggle('is-reduced-motion', !softEnabled);
}

function bootstrap() {
  const appShell = document.getElementById('app');
  const screenRoot = document.getElementById('screen-root');
  const audioIndicatorRoot = document.getElementById('audio-indicator-root');

  syncMotionPreference(appConfig.getSettings());
  appConfig.subscribe(syncMotionPreference);

  installTouchPolish(appShell);
  audioManager.installUnlockHook();
  registerAllSpecialMechanics();
  audioManager.setMuted(!sessionState.getState().soundEnabled);
  mountAudioIndicator(audioIndicatorRoot);
  registerServiceWorker();

  let currentCleanup = null;

  function navigate(screenName, activityId = null, options = {}) {
    if (typeof currentCleanup === 'function') {
      currentCleanup();
      currentCleanup = null;
    }

    if (!options.preserveVoice) {
      audioManager.stopAll();
    }

    const renderer = SCREEN_RENDERERS[screenName] || renderWelcomeScreen;
    sessionState.setScreen(screenName, activityId);

    screenRoot.innerHTML = '';

    try {
      currentCleanup = renderer({
        container: screenRoot,
        activityId,
        navigate,
      });
    } catch (err) {
      console.error(`[EMOPI] Error al cargar pantalla "${screenName}":`, err);
      screenRoot.innerHTML = `
        <div class="screen activity-screen">
          <section class="closing-stage" role="alert" style="margin: auto;">
            <div class="closing-body">
              <h2>Algo salió mal al cargar esta pantalla</h2>
              <p>Toca el botón para regresar al mapa y seguir jugando.</p>
            </div>
            <div class="closing-actions">
              <button type="button" class="btn btn-primary btn-block" data-action="recover-map">
                <span>Mapa</span>
              </button>
            </div>
          </section>
        </div>
      `;
      const recoverBtn = screenRoot.querySelector('[data-action="recover-map"]');
      if (recoverBtn) {
        recoverBtn.addEventListener('click', () => navigate('map'));
      }
      currentCleanup = null;
    }
  }

  window.addEventListener('pagehide', () => {
    document.querySelectorAll('video').forEach((v) => {
      try {
        v.pause();
      } catch {
        // Pausa segura
      }
    });
    audioManager.stopAll();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      document.querySelectorAll('video').forEach((v) => {
        try {
          v.pause();
        } catch {
          // Pausa segura
        }
      });
      audioManager.stopAll();
    }
  });

  navigate('welcome');
}

document.addEventListener('DOMContentLoaded', bootstrap);
