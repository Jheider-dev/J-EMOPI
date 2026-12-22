const CACHE_NAME = 'emopi-core-v25';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './styles/tokens.css',
  './styles/base.css',
  './styles/components.css',
  './styles/screens.css',
  './src/main.js',
  './src/data/appConfig.js',
  './src/data/assetsConfig.js',
  './src/data/emotions.js',
  './src/data/activities.js',
  './src/state/sessionState.js',
  './src/services/audioManager.js',
  './src/services/mediaLoader.js',
  './src/utils/touchGuard.js',
  './src/components/audioIndicator.js',
  './src/components/emotionBar.js',
  './src/components/monsterIllustrations.js',
  './src/components/sceneIllustrations.js',
  './src/components/snowLayer.js',
  './src/components/uiIcons.js',
  './src/engine/activityEngine.js',
  './src/engine/specialMechanics.js',
  './src/screens/welcomeScreen.js',
  './src/screens/introMonstersScreen.js',
  './src/screens/worldMapScreen.js',
  './src/screens/activityScreen.js',
  './assets/images/ui/icon-emopi.svg',
  './assets/images/emotions/alegria.png',
  './assets/images/emotions/tristeza.png',
  './assets/images/emotions/sorpresa.png',
  './assets/images/emotions/miedo.png',
  './assets/images/emotions/asco.png',
  './assets/images/emotions/ira.png',
  './assets/images/gestures/ojos-abiertos.png',
  './assets/images/gestures/cejas-arriba.png',
  './assets/images/gestures/boca-en-o.png',
  './assets/images/gestures/taparse-la-nariz.png',
  './assets/images/gestures/fruncir-el-ceno.png',
  './assets/images/gestures/sacar-la-lengua.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => cached || caches.match('./index.html'))
      )
  );
});
