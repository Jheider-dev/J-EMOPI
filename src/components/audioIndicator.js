import { audioManager } from '../services/audioManager.js';

export function mountAudioIndicator(container) {
  if (!container) return () => {};

  return audioManager.subscribe((state) => {
    if (!state || state.status === 'idle') {
      container.innerHTML = '';
      return;
    }

    const isSimulated = state.status === 'simulated';
    const isBlocked = state.status === 'blocked';
    const statusClass = isBlocked
      ? 'is-blocked'
      : isSimulated
        ? 'is-fallback'
        : '';

    const tagText = isBlocked
      ? 'Toca para audio'
      : isSimulated
        ? 'Voz visual'
        : 'Audio';

    container.innerHTML = `
      <div class="audio-pill ${statusClass}" role="status">
        <div class="audio-pill-waves" aria-hidden="true">
          <span></span><span></span><span></span>
        </div>
        <div class="audio-pill-text">${escapeHtml(state.label || 'Reproduciendo...')}</div>
        <span class="audio-pill-tag">${tagText}</span>
      </div>
    `;
  });
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}
