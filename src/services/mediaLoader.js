import { appConfig } from '../data/appConfig.js';

const imageStatusCache = new Map();
const videoStatusCache = new Map();

export function probeImage(src) {
  if (!src || appConfig.isDemoMode()) return Promise.resolve(false);
  if (imageStatusCache.has(src)) {
    return Promise.resolve(imageStatusCache.get(src));
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      imageStatusCache.set(src, true);
      resolve(true);
    };
    img.onerror = () => {
      imageStatusCache.set(src, false);
      resolve(false);
    };
    img.src = src;
  });
}

export function hydrateImageSlot(container, src, altText) {
  if (!container || !src || appConfig.isDemoMode()) return;
  const token = String(Date.now() + Math.random());
  container.dataset.mediaToken = token;

  probeImage(src).then((exists) => {
    if (!exists || container.dataset.mediaToken !== token || !container.isConnected) return;
    const img = document.createElement('img');
    img.src = src;
    img.alt = altText || '';
    img.draggable = false;
    img.className = 'real-media-img';
    container.innerHTML = '';
    container.appendChild(img);
    container.dataset.realMediaLoaded = 'true';
  });
}

export function mountVideoSlot({
  container,
  src,
  poster = '',
  onVideoPlay,
  onVideoEnded,
  onReady,
}) {
  if (!container || !src || appConfig.isDemoMode() || videoStatusCache.get(src) === false) {
    return () => {};
  }

  let disposed = false;
  const video = document.createElement('video');
  video.className = 'real-media-video';
  video.controls = true;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.preload = 'metadata';
  if (poster) video.poster = poster;

  const cleanupVideo = () => {
    disposed = true;
    video.onloadeddata = null;
    video.onerror = null;
    video.onplay = null;
    video.onended = null;
    try {
      video.pause();
      video.removeAttribute('src');
      video.load();
    } catch {
      // Limpieza segura
    }
    if (video.parentElement === container) {
      video.remove();
    }
  };

  video.onloadeddata = () => {
    if (disposed || !container.isConnected) return;
    videoStatusCache.set(src, true);
    container.innerHTML = '';
    container.appendChild(video);
    if (typeof onReady === 'function') onReady(video);
  };

  video.onerror = () => {
    if (disposed) return;
    videoStatusCache.set(src, false);
    cleanupVideo();
  };

  video.onplay = () => {
    if (!disposed && typeof onVideoPlay === 'function') onVideoPlay(video);
  };

  video.onended = () => {
    if (!disposed && typeof onVideoEnded === 'function') onVideoEnded(video);
  };

  video.src = src;
  return cleanupVideo;
}

export function clearMediaCache() {
  imageStatusCache.clear();
  videoStatusCache.clear();
}
