export function bindSafeTap(element, handler, { cooldownMs = 220 } = {}) {
  if (!element || typeof handler !== 'function') return () => {};
  let lastTriggerAt = 0;

  const listener = (event) => {
    const now = performance.now();
    if (now - lastTriggerAt < cooldownMs) return;
    lastTriggerAt = now;
    handler(event);
  };

  element.addEventListener('click', listener);
  return () => element.removeEventListener('click', listener);
}

export function installTouchPolish(rootElement) {
  if (!rootElement) return;

  rootElement.addEventListener('dragstart', (event) => {
    event.preventDefault();
  });

  rootElement.addEventListener('contextmenu', (event) => {
    if (event.target.closest('button, svg, img')) {
      event.preventDefault();
    }
  });
}
