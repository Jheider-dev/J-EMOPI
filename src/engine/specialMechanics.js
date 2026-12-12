import { ActivityEngine } from './activityEngine.js';
import { ASSETS_CONFIG } from '../data/assetsConfig.js';
import { uiIcon } from '../components/uiIcons.js';
import { bindSafeTap } from '../utils/touchGuard.js';

const SURPRISE_FACE_PARTS = [
  { id: 'eyes', icon: 'eyesWide', label: 'Ojos abiertos' },
  { id: 'brows', icon: 'browsUp', label: 'Cejas arriba' },
  { id: 'mouth', icon: 'mouthOpen', label: 'Boca en O' },
];

const SURPRISE_SELF_GESTURES = [
  { id: 'eyes', icon: 'eyesWide', label: 'Ojos abiertos' },
  { id: 'mouth', icon: 'mouthOpen', label: 'Boca abierta' },
  { id: 'hands', icon: 'handsUp', label: 'Manos arriba' },
];

const ANGER_SPARK_CLUES = [
  {
    id: 'spark',
    icon: 'spark',
    label: 'La chispa',
    audioSrc: ASSETS_CONFIG.audio.voices.act11Clues.spark,
    clueText: 'La ira se siente como una chispita caliente cuando algo no sale como esperábamos.',
  },
  {
    id: 'chest',
    icon: 'heart',
    label: 'El pecho',
    audioSrc: ASSETS_CONFIG.audio.voices.act11Clues.chest,
    clueText: 'El pecho late rápido y se siente tensión, pero respirar despacito ayuda a calmarlo.',
  },
  {
    id: 'blocks',
    icon: 'blocks',
    label: 'Los bloques',
    audioSrc: ASSETS_CONFIG.audio.voices.act11Clues.blocks,
    clueText: 'Golpear o romper no arregla la torre; podemos pedir ayuda y volver a construir.',
  },
];

const ANGER_STORM_CLUES = [
  {
    id: 'cheeks',
    icon: 'cheeks',
    label: 'Mejillas',
    audioSrc: ASSETS_CONFIG.audio.voices.act12Clues.cheeks,
    clueText: 'Las mejillas se ponen rojas y calientes cuando empieza la tormenta de la ira.',
  },
  {
    id: 'brow',
    icon: 'browAngry',
    label: 'Ceño',
    audioSrc: ASSETS_CONFIG.audio.voices.act12Clues.brow,
    clueText: 'El ceño se frunce cuando una pieza del rompecabezas no encaja y nos frustramos.',
  },
  {
    id: 'fists',
    icon: 'fist',
    label: 'Puños',
    audioSrc: ASSETS_CONFIG.audio.voices.act12Clues.fists,
    clueText: 'Los puños se aprietan fuerte; abrir las manitos y respirar calma la tormenta.',
  },
];

function createSurpriseFaceBuilderHandler() {
  let activeGestures = { eyes: false, brows: false, mouth: false };

  return {
    renderSlot({ container, engine, audioManager }) {
      activeGestures = { eyes: false, brows: false, mouth: false };
      engine.updateSceneMeta({ activeGestures: { ...activeGestures } });

      const render = () => {
        const doneCount = Object.values(activeGestures).filter(Boolean).length;
        container.innerHTML = `
          <section class="special-mechanic-slot special-mechanic-slot--interactive" aria-label="Completa los gestos de sorpresa">
            <div class="special-mechanic-head">
              <span class="special-mechanic-slot__title">Toca los 3 gestos de sorpresa</span>
              <span class="special-mechanic-slot__tag">${doneCount}/3</span>
            </div>
            <div class="gesture-grid">
              ${SURPRISE_FACE_PARTS.map((part) => {
                const isOn = activeGestures[part.id];
                return `
                  <button
                    type="button"
                    class="gesture-btn ${isOn ? 'is-active' : ''}"
                    data-gesture-part="${part.id}"
                    aria-pressed="${isOn}"
                  >
                    <span class="gesture-btn__icon" aria-hidden="true">${uiIcon(isOn ? 'check' : part.icon)}</span>
                    <span>${part.label}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </section>
        `;

        container.querySelectorAll('[data-gesture-part]').forEach((btn) => {
          bindSafeTap(btn, () => {
            const key = btn.dataset.gesturePart;
            if (!key) return;
            activeGestures[key] = true;
            audioManager.playSfx('magic');
            engine.updateSceneMeta({ activeGestures: { ...activeGestures } });
            render();

            const count = Object.values(activeGestures).filter(Boolean).length;
            if (count === 3) {
              engine.clearFeedback();
              audioManager.playVoice({
                src: ASSETS_CONFIG.audio.voices.act05GesturesDone,
                label: '¡Muy bien! Ojos grandes, cejas arriba y boca en O. Ahora elige la emoción abajo.',
                durationMs: 2400,
              });
            }
          }, { cooldownMs: 160 });
        });
      };

      render();
    },

    beforeEvaluate() {
      const doneCount = Object.values(activeGestures).filter(Boolean).length;
      if (doneCount < 3) {
        return {
          allow: false,
          message: 'Primero toca los 3 gestos de sorpresa arriba (ojos, cejas y boca).',
        };
      }
      return { allow: true };
    },

    onDestroy() {
      activeGestures = { eyes: false, brows: false, mouth: false };
    },
  };
}

function createSurpriseGesturePickHandler() {
  let selectedGesture = '';

  return {
    renderSlot({ container, engine, audioManager }) {
      selectedGesture = '';
      engine.updateSceneMeta({ selectedGesture });

      const render = () => {
        container.innerHTML = `
          <section class="special-mechanic-slot special-mechanic-slot--interactive" aria-label="Elige tu gesto de sorpresa">
            <div class="special-mechanic-head">
              <span class="special-mechanic-slot__title">¿Qué gesto hiciste tú?</span>
              <span class="special-mechanic-slot__tag">${selectedGesture ? 'Listo' : 'Elige 1'}</span>
            </div>
            <div class="gesture-grid">
              ${SURPRISE_SELF_GESTURES.map((item) => {
                const isSelected = selectedGesture === item.id;
                return `
                  <button
                    type="button"
                    class="gesture-btn ${isSelected ? 'is-active' : ''}"
                    data-self-gesture="${item.id}"
                    aria-pressed="${isSelected}"
                  >
                    <span class="gesture-btn__icon" aria-hidden="true">${uiIcon(isSelected ? 'check' : item.icon)}</span>
                    <span>${item.label}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </section>
        `;

        container.querySelectorAll('[data-self-gesture]').forEach((btn) => {
          bindSafeTap(btn, () => {
            selectedGesture = btn.dataset.selfGesture || '';
            const chosen = SURPRISE_SELF_GESTURES.find((g) => g.id === selectedGesture);
            audioManager.playSfx('magic');
            engine.clearFeedback();
            engine.updateSceneMeta({ selectedGesture });
            render();
            if (chosen) {
              audioManager.playVoice({
                src: `${ASSETS_CONFIG.audio.voices.act06GesturePrefix}${chosen.id}.mp3`,
                label: `¡Genial! Hiciste: ${chosen.label}. Ahora elige la emoción abajo.`,
                durationMs: 2100,
              });
            }
          }, { cooldownMs: 160 });
        });
      };

      render();
    },

    beforeEvaluate() {
      if (!selectedGesture) {
        return {
          allow: false,
          message: 'Primero elige arriba con qué gesto te identificaste cuando salió el conejo.',
        };
      }
      return { allow: true };
    },

    onDestroy() {
      selectedGesture = '';
    },
  };
}

function createClueExplorerHandler({ clues, title, incompleteMessage, ariaLabel }) {
  let foundClues = {};
  let activeClueText = '';
  let renderFn = null;

  function triggerClue(clueId, { engine, audioManager }) {
    const clue = clues.find((item) => item.id === clueId);
    if (!clue) return;

    foundClues[clue.id] = true;
    activeClueText = clue.clueText;
    if (Object.keys(foundClues).length >= clues.length) {
      engine.clearFeedback();
    }
    audioManager.playSfx('spark');
    engine.updateSceneMeta({ foundClues: { ...foundClues } });
    if (typeof renderFn === 'function') renderFn();

    audioManager.playVoice({
      src: clue.audioSrc,
      label: clue.clueText,
      durationMs: 3200,
    });
  }

  return {
    renderSlot({ container, engine, audioManager }) {
      foundClues = {};
      activeClueText = '';
      engine.updateSceneMeta({ foundClues: {} });

      renderFn = () => {
        const doneCount = Object.keys(foundClues).length;
        container.innerHTML = `
          <section class="special-mechanic-slot special-mechanic-slot--interactive" aria-label="${ariaLabel}">
            <div class="special-mechanic-head">
              <span class="special-mechanic-slot__title">${title}</span>
              <span class="special-mechanic-slot__tag">${doneCount}/${clues.length}</span>
            </div>
            <div class="gesture-grid">
              ${clues
                .map((clue) => {
                  const isFound = Boolean(foundClues[clue.id]);
                  return `
                    <button
                      type="button"
                      class="gesture-btn ${isFound ? 'is-active' : ''}"
                      data-clue-id="${clue.id}"
                      aria-pressed="${isFound}"
                    >
                      <span class="gesture-btn__icon" aria-hidden="true">${uiIcon(isFound ? 'check' : clue.icon)}</span>
                      <span>${clue.label}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
            ${activeClueText ? `<p class="clue-callout">${activeClueText}</p>` : ''}
          </section>
        `;

        container.querySelectorAll('[data-clue-id]').forEach((btn) => {
          bindSafeTap(btn, () => {
            triggerClue(btn.dataset.clueId, { engine, audioManager });
          }, { cooldownMs: 160 });
        });
      };

      renderFn();
    },

    onSceneHotspotTap(hotspotId, ctx) {
      triggerClue(hotspotId, ctx);
    },

    beforeEvaluate() {
      const doneCount = Object.keys(foundClues).length;
      if (doneCount < clues.length) {
        return {
          allow: false,
          message: incompleteMessage,
        };
      }
      return { allow: true };
    },

    onDestroy() {
      foundClues = {};
      activeClueText = '';
      renderFn = null;
    },
  };
}

export function registerAllSpecialMechanics() {
  ActivityEngine.registerSpecialMechanic('surprise_face_builder', createSurpriseFaceBuilderHandler());
  ActivityEngine.registerSpecialMechanic('surprise_gesture_pick', createSurpriseGesturePickHandler());
  ActivityEngine.registerSpecialMechanic(
    'anger_spark_clues',
    createClueExplorerHandler({
      clues: ANGER_SPARK_CLUES,
      title: 'Toca las 3 pistas (o tócalas en la escena)',
      incompleteMessage: 'Primero toca las 3 pistas: La chispa, El pecho y Los bloques.',
      ariaLabel: 'Pistas interactivas de la ira',
    })
  );
  ActivityEngine.registerSpecialMechanic(
    'anger_storm_clues',
    createClueExplorerHandler({
      clues: ANGER_STORM_CLUES,
      title: 'Toca las 3 señales iluminadas',
      incompleteMessage: 'Primero toca las 3 pistas iluminadas: Mejillas, Ceño y Puños.',
      ariaLabel: 'Señales de tormenta en el personaje',
    })
  );
}
