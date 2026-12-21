import { ActivityEngine } from './activityEngine.js';
import { ASSETS_CONFIG } from '../data/assetsConfig.js';
import { uiIcon } from '../components/uiIcons.js';
import { bindSafeTap } from '../utils/touchGuard.js';

const SURPRISE_FACE_PARTS = [
  {
    id: 'eyes',
    icon: 'eyesWide',
    gestureSrc: ASSETS_CONFIG.images.gestures.ojosAbiertos,
    label: 'Ojos abiertos',
  },
  {
    id: 'brows',
    icon: 'browsUp',
    gestureSrc: ASSETS_CONFIG.images.gestures.cejasArriba,
    label: 'Cejas arriba',
  },
  {
    id: 'mouth',
    icon: 'mouthOpen',
    gestureSrc: ASSETS_CONFIG.images.gestures.bocaEnO,
    label: 'Boca en O',
  },
];

const PUPPY_BOXES = [
  { id: 'red', label: 'Caja roja', color: '#FF6B6B' },
  { id: 'blue', label: 'Caja azul', color: '#4DABF7' },
  { id: 'yellow', label: 'Caja amarilla', color: '#FFD43B' },
];

const ANGER_PARK_CLUES = [
  {
    id: 'cloud',
    icon: 'cloudStorm',
    label: 'La nube',
    audioSrc: ASSETS_CONFIG.audio.voices.act11Clues.cloud,
    clueText: 'Cuando algo nos molesta mucho, parece que creciera una nube oscura de tormenta.',
  },
  {
    id: 'chest',
    icon: 'heart',
    label: 'El pecho',
    audioSrc: ASSETS_CONFIG.audio.voices.act11Clues.chest,
    clueText: 'Sentir ira es normal y hace latir rápido el pecho, pero respirar ayuda a enfriarlo.',
  },
  {
    id: 'hands',
    icon: 'fist',
    label: 'Las manos',
    audioSrc: ASSETS_CONFIG.audio.voices.act11Clues.hands,
    clueText: 'Golpear o romper cosas no ayuda; podemos hablar con calma con mamá o papá.',
  },
];

const ANGER_BLOCKS_CLUES = [
  {
    id: 'cheeks',
    icon: 'cheeks',
    label: 'Mejillas',
    audioSrc: ASSETS_CONFIG.audio.voices.act12Clues.cheeks,
    clueText: 'Las mejillas se ponen rojas y calientes cuando se cae nuestra torre favorita.',
  },
  {
    id: 'brow',
    icon: 'browAngry',
    gestureSrc: ASSETS_CONFIG.images.gestures.fruncirElCeno,
    label: 'Ceño',
    audioSrc: ASSETS_CONFIG.audio.voices.act12Clues.brow,
    clueText: 'El ceño se frunce cuando sentimos frustración y enojo.',
  },
  {
    id: 'fists',
    icon: 'fist',
    label: 'Puños',
    audioSrc: ASSETS_CONFIG.audio.voices.act12Clues.fists,
    clueText: 'Los puños se aprietan fuerte; soltar las manos y respirar calma la tormenta.',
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
                    <span class="gesture-btn__icon ${part.gestureSrc ? 'gesture-btn__icon--img' : ''}" aria-hidden="true">
                      ${
                        part.gestureSrc
                          ? `<img class="gesture-img" src="${part.gestureSrc}" alt="" draggable="false" decoding="async" />`
                          : uiIcon(isOn ? 'check' : part.icon)
                      }
                    </span>
                    <span>${part.label}</span>
                    ${isOn ? `<span class="gesture-btn__check" aria-hidden="true">${uiIcon('check', '', 11)}</span>` : ''}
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

function createSurprisePuppyBoxHandler() {
  let openedBox = '';
  let renderFn = null;

  function openBox(boxId, { engine, audioManager }) {
    const chosen = PUPPY_BOXES.find((b) => b.id === boxId);
    if (!chosen) return;
    openedBox = chosen.id;
    audioManager.playSfx('bark');
    engine.clearFeedback();
    engine.updateSceneMeta({ openedBox });
    if (typeof renderFn === 'function') renderFn();

    audioManager.playVoice({
      src: ASSETS_CONFIG.audio.voices.act06PuppyFound,
      label: `¡Guau, guau! Abriste la ${chosen.label.toLowerCase()} y salió un perrito sorpresa. Ahora elige la emoción abajo.`,
      durationMs: 2600,
    });
  }

  return {
    renderSlot({ container, engine, audioManager }) {
      openedBox = '';
      engine.updateSceneMeta({ openedBox });

      renderFn = () => {
        container.innerHTML = `
          <section class="special-mechanic-slot special-mechanic-slot--interactive" aria-label="Abrir una caja de colores">
            <div class="special-mechanic-head">
              <span class="special-mechanic-slot__title">${openedBox ? '¡Descubriste al perrito sorpresa!' : 'Toca una caja de colores para abrirla'}</span>
              <span class="special-mechanic-slot__tag">${openedBox ? 'Abierta' : '3 cajas'}</span>
            </div>
            <div class="gesture-grid">
              ${PUPPY_BOXES.map((box) => {
                const isOpen = openedBox === box.id;
                return `
                  <button
                    type="button"
                    class="gesture-btn ${isOpen ? 'is-active' : ''}"
                    data-box-id="${box.id}"
                    aria-pressed="${isOpen}"
                  >
                    <span class="gesture-btn__icon" style="color: ${isOpen ? '#2B2A4C' : box.color};" aria-hidden="true">${uiIcon(isOpen ? 'check' : 'giftBox')}</span>
                    <span>${box.label}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </section>
        `;

        container.querySelectorAll('[data-box-id]').forEach((btn) => {
          bindSafeTap(btn, () => {
            openBox(btn.dataset.boxId, { engine, audioManager });
          }, { cooldownMs: 180 });
        });
      };

      renderFn();
    },

    onSceneHotspotTap(hotspotId, ctx) {
      openBox(hotspotId, ctx);
    },

    beforeEvaluate() {
      if (!openedBox) {
        return {
          allow: false,
          message: 'Primero toca una de las 3 cajas de colores para descubrir la sorpresa.',
        };
      }
      return { allow: true };
    },

    onDestroy() {
      openedBox = '';
      renderFn = null;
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
                      <span class="gesture-btn__icon ${clue.gestureSrc ? 'gesture-btn__icon--img' : ''}" aria-hidden="true">
                        ${
                          clue.gestureSrc
                            ? `<img class="gesture-img" src="${clue.gestureSrc}" alt="" draggable="false" decoding="async" />`
                            : uiIcon(isFound ? 'check' : clue.icon)
                        }
                      </span>
                      <span>${clue.label}</span>
                      ${isFound ? `<span class="gesture-btn__check" aria-hidden="true">${uiIcon('check', '', 11)}</span>` : ''}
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
  ActivityEngine.registerSpecialMechanic('surprise_puppy_box', createSurprisePuppyBoxHandler());
  ActivityEngine.registerSpecialMechanic(
    'anger_park_storm_clues',
    createClueExplorerHandler({
      clues: ANGER_PARK_CLUES,
      title: 'Toca las 3 señales de la tormenta',
      incompleteMessage: 'Primero toca las 3 señales: La nube, El pecho y Las manos.',
      ariaLabel: 'Señales de tormenta en el parque',
    })
  );
  ActivityEngine.registerSpecialMechanic(
    'anger_blocks_first_clues',
    createClueExplorerHandler({
      clues: ANGER_BLOCKS_CLUES,
      title: 'Toca las 3 señales iluminadas',
      incompleteMessage: 'Primero toca las 3 señales: Mejillas, Ceño y Puños.',
      ariaLabel: 'Señales de frustración al caer los bloques',
    })
  );
}
