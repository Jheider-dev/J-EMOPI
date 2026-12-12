import { sessionState } from './state/sessionState.js';
import { appConfig } from './data/appConfig.js';
import { audioManager } from './services/audioManager.js';
import { mountAudioIndicator } from './components/audioIndicator.js';
import { registerAllSpecialMechanics } from './engine/specialMechanics.js';
import { installTouchPolish } from './utils/touchGuard.js';
import { renderWelcomeScreen } from './screens/welcomeScreen.js';
import { renderAvatarScreen } from './screens/avatarScreen.js';
import { renderIntroMonstersScreen } from './screens/introMonstersScreen.js';
import { renderWorldMapScreen } from './screens/worldMapScreen.js';
import { renderActivityScreen } from './screens/activityScreen.js';

const SCREEN_RENDERERS = {
  welcome: renderWelcomeScreen,
  avatar: renderAvatarScreen,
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

function syncDemoBodyClass(isDemo) {
  document.body.classList.toggle('is-demo-mode', Boolean(isDemo));
}

function bootstrap() {
  const appShell = document.getElementById('app');
  const screenRoot = document.getElementById('screen-root');
  const audioIndicatorRoot = document.getElementById('audio-indicator-root');

  syncDemoBodyClass(appConfig.isDemoMode());
  appConfig.subscribe(syncDemoBodyClass);

  installTouchPolish(appShell);
  audioManager.installUnlockHook();
  registerAllSpecialMechanics();
  audioManager.setMuted(!sessionState.getState().soundEnabled);
  mountAudioIndicator(audioIndicatorRoot);
  registerServiceWorker();

  let currentCleanup = null;

  function navigate(screenName, activityId = null) {
    if (typeof currentCleanup === 'function') {
      currentCleanup();
      currentCleanup = null;
    }

    audioManager.stopAll();

    const renderer = SCREEN_RENDERERS[screenName] || renderWelcomeScreen;
    sessionState.setScreen(screenName, activityId);

    screenRoot.innerHTML = '';

    currentCleanup = renderer({
      container: screenRoot,
      activityId,
      navigate,
    });
  }

  window.addEventListener('pagehide', () => {
    audioManager.stopAll();
  });

  navigate('welcome');
}

document.addEventListener('DOMContentLoaded', bootstrap);
