const SNOW_PRESETS = [
  { x: 6, size: 7, dur: 11.5, delay: -2.1, drift: 10, alpha: 0.55 },
  { x: 14, size: 10, dur: 14.2, delay: -8.4, drift: -12, alpha: 0.45 },
  { x: 22, size: 6, dur: 10.4, delay: -4.7, drift: 8, alpha: 0.6 },
  { x: 31, size: 9, dur: 13.6, delay: -1.3, drift: -10, alpha: 0.48 },
  { x: 39, size: 7, dur: 12.1, delay: -6.9, drift: 12, alpha: 0.52 },
  { x: 48, size: 11, dur: 15.8, delay: -10.2, drift: -14, alpha: 0.42 },
  { x: 56, size: 6, dur: 9.8, delay: -3.5, drift: 9, alpha: 0.58 },
  { x: 65, size: 8, dur: 12.9, delay: -7.6, drift: -11, alpha: 0.5 },
  { x: 74, size: 10, dur: 14.8, delay: -0.9, drift: 11, alpha: 0.44 },
  { x: 83, size: 7, dur: 11.2, delay: -5.4, drift: -9, alpha: 0.56 },
  { x: 91, size: 9, dur: 13.4, delay: -9.1, drift: -12, alpha: 0.46 },
  { x: 10, size: 6, dur: 12.7, delay: -11.3, drift: 11, alpha: 0.48 },
  { x: 27, size: 8, dur: 15.1, delay: -5.8, drift: 13, alpha: 0.42 },
  { x: 44, size: 6, dur: 10.9, delay: -8.9, drift: -8, alpha: 0.54 },
  { x: 61, size: 9, dur: 16.2, delay: -2.8, drift: 12, alpha: 0.4 },
  { x: 78, size: 7, dur: 11.8, delay: -12.4, drift: -10, alpha: 0.52 },
  { x: 88, size: 6, dur: 10.6, delay: -4.1, drift: -8, alpha: 0.56 },
  { x: 18, size: 8, dur: 14.5, delay: -6.2, drift: 9, alpha: 0.44 },
];

export function renderSnowLayerMarkup({ enabled = true, variant = 'light', count = 16 } = {}) {
  if (!enabled) return '';

  const safeCount = Math.max(12, Math.min(20, Number(count) || 16));
  const safeVariant = variant === 'modal' ? 'modal' : 'light';

  const flakes = [];
  for (let i = 0; i < safeCount; i += 1) {
    const preset = SNOW_PRESETS[i % SNOW_PRESETS.length];
    flakes.push(
      `<span class="emopi-snow-flake" style="--x:${preset.x}%;--size:${preset.size}px;--dur:${preset.dur}s;--delay:${preset.delay}s;--drift:${preset.drift}px;--alpha:${preset.alpha};"></span>`
    );
  }

  return `<div class="emopi-snow-layer emopi-snow-layer--${safeVariant}" aria-hidden="true">${flakes.join('')}</div>`;
}
