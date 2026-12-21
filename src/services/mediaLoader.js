const imageStatusCache = new Map();
const videoStatusCache = new Map();

export function isIntroVideoSrc(src) {
  return typeof src === 'string' && /(?:^|[/_-])intro(?:duccion)?(?:[._/-]|$)/i.test(src);
}

export function probeImage(src) {
  if (!src) return Promise.resolve(false);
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
  if (!container || !src) return;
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
  autoPlay = false,
  loopScene = false,
  isIntroVideo = false,
  muted = null,
  showNativeControls = null,
  onVideoPlay,
  onVideoEnded,
  onAutoplayMuted,
  onReady,
  onFallback,
}) {
  if (!container || !src || videoStatusCache.get(src) === false) {
    if (typeof onFallback === 'function') onFallback();
    return () => {};
  }

  let disposed = false;
  const introMode = Boolean(isIntroVideo) || isIntroVideoSrc(src);
  const shouldLoop = introMode ? false : Boolean(loopScene);
  const seamlessScene = Boolean(loopScene) || Boolean(isIntroVideo);
  const useNativeControls =
    showNativeControls !== null ? Boolean(showNativeControls) : !seamlessScene;
  const initialMuted = muted !== null ? Boolean(muted) : shouldLoop;

  const video = document.createElement('video');
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('webkit-playsinline', '');
  video.disablePictureInPicture = true;
  video.preload = 'auto';
  video.controls = useNativeControls;
  video.loop = shouldLoop;
  video.autoplay = Boolean(autoPlay || seamlessScene);
  video.muted = initialMuted;
  video.defaultMuted = initialMuted;

  if (seamlessScene) {
    video.className = 'real-media-video real-media-video--loop';
    video.setAttribute('autoplay', '');
  } else {
    video.className = 'real-media-video';
    video.setAttribute('controlsList', 'nodownload');
    if (poster) video.poster = poster;
  }

  if (shouldLoop) {
    video.setAttribute('loop', '');
  } else {
    video.removeAttribute('loop');
  }

  if (initialMuted) {
    video.setAttribute('muted', '');
  } else {
    video.removeAttribute('muted');
  }

  const cleanupVideo = () => {
    disposed = true;
    video.onloadeddata = null;
    video.onerror = null;
    video.onplay = null;
    video.onended = null;
    try {
      video.pause();
      video.currentTime = 0;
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
    try {
      video.currentTime = 0;
    } catch {
      // Reinicio seguro
    }
    container.innerHTML = '';
    container.appendChild(video);
    if (typeof onReady === 'function') onReady(video);

    if (autoPlay || seamlessScene) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (disposed) return;
          if (!video.muted) {
            video.muted = true;
            video.defaultMuted = true;
            video.setAttribute('muted', '');
            if (typeof onAutoplayMuted === 'function') onAutoplayMuted(video);
            video.play().catch(() => {});
          }
        });
      }
    }
  };

  video.onerror = () => {
    if (disposed) return;
    videoStatusCache.set(src, false);
    cleanupVideo();
    if (typeof onFallback === 'function') onFallback();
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
