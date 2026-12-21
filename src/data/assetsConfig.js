export const ASSETS_CONFIG = {
  images: {
    monsters: {
      alegria: './assets/images/emotions/alegria.png',
      tristeza: './assets/images/emotions/tristeza.png',
      sorpresa: './assets/images/emotions/sorpresa.png',
      miedo: './assets/images/emotions/miedo.png',
      asco: './assets/images/emotions/asco.png',
      ira: './assets/images/emotions/ira.png',
    },
    gestures: {
      ojosAbiertos: './assets/images/gestures/ojos-abiertos.png',
      cejasArriba: './assets/images/gestures/cejas-arriba.png',
      bocaEnO: './assets/images/gestures/boca-en-o.png',
      taparseLaNariz: './assets/images/gestures/taparse-la-nariz.png',
      fruncirElCeno: './assets/images/gestures/fruncir-el-ceno.png',
      sacarLaLengua: './assets/images/gestures/sacar-la-lengua.png',
    },
    scenes: {
      1: './assets/images/scenes/act-01-cumpleanos-3p.png',
      2: './assets/images/scenes/act-02-cumpleanos-1p.png',
      3: './assets/images/scenes/act-03-lechera-3p.png',
      4: './assets/images/scenes/act-04-parque-1p.png',
      5: './assets/images/scenes/act-05-mago-conejo-3p.png',
      6: './assets/images/scenes/act-06-cajas-perrito-1p.png',
      7: './assets/images/scenes/act-07-oscuridad-3p.png',
      8: './assets/images/scenes/act-08-tormenta-1p.png',
      9: './assets/images/scenes/act-09-alan-basura-3p.png',
      10: './assets/images/scenes/act-10-jarabe-1p.png',
      11: './assets/images/scenes/act-11-parque-tormenta-3p.png',
      12: './assets/images/scenes/act-12-bloques-tormenta-1p.png',
    },
  },
  audio: {
    emotions: {
      alegria: './assets/audio/voices/emo-alegria.mp3',
      tristeza: './assets/audio/voices/emo-tristeza.mp3',
      sorpresa: './assets/audio/voices/emo-sorpresa.mp3',
      miedo: './assets/audio/voices/emo-miedo.mp3',
      asco: './assets/audio/voices/emo-asco.mp3',
      ira: './assets/audio/voices/emo-ira.mp3',
    },
    introMonsters: {
      alegria: './assets/audio/voices/intro-monstruo-alegria.mp3',
      tristeza: './assets/audio/voices/intro-monstruo-tristeza.mp3',
      sorpresa: './assets/audio/voices/intro-monstruo-sorpresa.mp3',
      miedo: './assets/audio/voices/intro-monstruo-miedo.mp3',
      asco: './assets/audio/voices/intro-monstruo-asco.mp3',
      ira: './assets/audio/voices/intro-monstruo-ira.mp3',
    },
    sfx: {},
    questions: {
      comoTeSentiste: './assets/audio/voices/q-como-te-sentiste.mp3',
      comoCreesNino: './assets/audio/voices/q-como-crees-nino.mp3',
    },
    voices: {
      act05GesturesDone: './assets/audio/voices/act-05-gestos-listo.mp3',
      act06PuppyFound: './assets/audio/voices/act-06-perrito-sorpresa.mp3',
      act07Stages: {
        1: {
          question: './assets/audio/voices/act-07-m1-question.mp3',
          positive: './assets/audio/voices/act-07-m1-positive.mp3',
          retry: './assets/audio/voices/act-07-m1-retry.mp3',
        },
        2: {
          question: './assets/audio/voices/act-07-m2-question.mp3',
          positive: './assets/audio/voices/act-07-m2-positive.mp3',
          retry: './assets/audio/voices/act-07-m2-retry.mp3',
        },
        3: {
          question: './assets/audio/voices/act-07-m3-question.mp3',
          positive: './assets/audio/voices/act-07-m3-positive.mp3',
          retry: './assets/audio/voices/act-07-m3-retry.mp3',
        },
      },
      act10Reactions: {
        noMeGusta: './assets/audio/voices/act-10-reaccion-no-me-gusta.mp3',
        agg: './assets/audio/voices/act-10-reaccion-agg.mp3',
        iuuuu: './assets/audio/voices/act-10-reaccion-iuuuu.mp3',
        puaj: './assets/audio/voices/act-10-reaccion-puaj.mp3',
        guacala: './assets/audio/voices/act-10-reaccion-guacala.mp3',
      },
      act11Clues: {
        cloud: './assets/audio/voices/act-11-pista-nube.mp3',
        chest: './assets/audio/voices/act-11-pista-pecho.mp3',
        hands: './assets/audio/voices/act-11-pista-manos.mp3',
      },
      act12Clues: {
        cheeks: './assets/audio/voices/act-12-pista-mejillas.mp3',
        brow: './assets/audio/voices/act-12-pista-ceno.mp3',
        fists: './assets/audio/voices/act-12-pista-punos.mp3',
      },
      act12BreathPrefix: './assets/audio/voices/act-12-respira-',
    },
  },
  video: {
    introMonsters: './assets/video/Cuento%20de%20bienvenida.mp4',
    intros: {
      5: './assets/video/Act5_sorpresa_introduccion.mp4',
      11: './assets/video/Act11_ira_introduccion.mp4',
    },
    act07Stages: {
      1: './assets/video/Act7_miedo_m1.mp4',
      2: './assets/video/Act7_miedo_m2.mp4',
      3: './assets/video/Act7_miedo_m3.mp4',
    },
    scenes: {
      1: './assets/video/Act1_alegria.mp4',
      2: './assets/video/Act2_alegria.mp4',
      3: './assets/video/Act3_tristeza.mp4',
      4: './assets/video/Act4_tristeza.mp4',
      5: './assets/video/Act5_sorpresa.mp4',
      6: './assets/video/Act6_sorpresa.mp4',
      7: './assets/video/Act7_miedo_m1.mp4',
      8: './assets/video/Act8_tristeza.mp4',
      9: './assets/video/Act9_asco.mp4',
      10: './assets/video/Act10_asco.mp4',
      11: './assets/video/Act11_ira.mp4',
      12: './assets/video/Act12_ira.mp4',
    },
  },
};

const SHARED_QUESTIONS = {
  1: ASSETS_CONFIG.audio.questions.comoCreesNino,
  2: ASSETS_CONFIG.audio.questions.comoTeSentiste,
  4: ASSETS_CONFIG.audio.questions.comoTeSentiste,
  5: ASSETS_CONFIG.audio.questions.comoCreesNino,
  8: ASSETS_CONFIG.audio.questions.comoTeSentiste,
  10: ASSETS_CONFIG.audio.questions.comoTeSentiste,
  12: ASSETS_CONFIG.audio.questions.comoTeSentiste,
};

export function buildActivityVoicePaths(activityId) {
  const id = Number(activityId);
  const num = String(id).padStart(2, '0');
  if (id === 7) {
    return {
      intro: '',
      question: ASSETS_CONFIG.audio.voices.act07Stages[1].question,
      positive: ASSETS_CONFIG.audio.voices.act07Stages[1].positive,
      retry: ASSETS_CONFIG.audio.voices.act07Stages[1].retry,
      closing: `./assets/audio/voices/act-${num}-closing.mp3`,
    };
  }
  return {
    intro: `./assets/audio/voices/act-${num}-intro.mp3`,
    question: SHARED_QUESTIONS[id] || `./assets/audio/voices/act-${num}-question.mp3`,
    positive: `./assets/audio/voices/act-${num}-positive.mp3`,
    retry: `./assets/audio/voices/act-${num}-retry.mp3`,
    closing: `./assets/audio/voices/act-${num}-closing.mp3`,
  };
}
