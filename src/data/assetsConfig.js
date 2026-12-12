export const ASSETS_CONFIG = {
  images: {
    avatars: {
      nino: './assets/images/avatars/avatar-nino.png',
      nina: './assets/images/avatars/avatar-nina.png',
    },
    monsters: {
      alegria: './assets/images/monsters/monstruo-alegria.png',
      tristeza: './assets/images/monsters/monstruo-tristeza.png',
      sorpresa: './assets/images/monsters/monstruo-sorpresa.png',
      miedo: './assets/images/monsters/monstruo-miedo.png',
      asco: './assets/images/monsters/monstruo-asco.png',
      ira: './assets/images/monsters/monstruo-ira.png',
    },
    scenes: {
      1: './assets/images/scenes/act-01-cumpleanos-3p.png',
      2: './assets/images/scenes/act-02-cumpleanos-1p.png',
      3: './assets/images/scenes/act-03-lechera-3p.png',
      4: './assets/images/scenes/act-04-parque-1p.png',
      5: './assets/images/scenes/act-05-mago-conejo-3p.png',
      6: './assets/images/scenes/act-06-sombrero-1p.png',
      7: './assets/images/scenes/act-07-kote-oscuridad-3p.png',
      8: './assets/images/scenes/act-08-tormenta-1p.png',
      9: './assets/images/scenes/act-09-ezer-basura-3p.png',
      10: './assets/images/scenes/act-10-jarabe-1p.png',
      11: './assets/images/scenes/act-11-bloques-chispa-3p.png',
      12: './assets/images/scenes/act-12-rompecabezas-tormenta.png',
    },
  },
  audio: {
    emotions: {
      alegria: './assets/audio/emotions/alegria.mp3',
      tristeza: './assets/audio/emotions/tristeza.mp3',
      sorpresa: './assets/audio/emotions/sorpresa.mp3',
      miedo: './assets/audio/emotions/miedo.mp3',
      asco: './assets/audio/emotions/asco.mp3',
      ira: './assets/audio/emotions/ira.mp3',
    },
    sfx: {
      tap: './assets/audio/sfx/tap.mp3',
      success: './assets/audio/sfx/success.mp3',
      retry: './assets/audio/sfx/retry.mp3',
      celebration: './assets/audio/sfx/celebration.mp3',
      magic: './assets/audio/sfx/magic.mp3',
      storm: './assets/audio/sfx/storm.mp3',
      yuck: './assets/audio/sfx/yuck.mp3',
      spark: './assets/audio/sfx/spark.mp3',
      breathe: './assets/audio/sfx/breathe.mp3',
    },
    voices: {
      welcomeStart: './assets/audio/voices/welcome-start.mp3',
      avatarNino: './assets/audio/voices/avatar-nino.mp3',
      avatarNina: './assets/audio/voices/avatar-nina.mp3',
      introMonstersStory: './assets/audio/voices/intro-monstruos-cuento.mp3',
      act05GesturesDone: './assets/audio/voices/act-05-gestos-listo.mp3',
      act06GesturePrefix: './assets/audio/voices/act-06-gesto-',
      act07KoteSong: './assets/audio/voices/act-07-cancion-kote.mp3',
      act08StormFx: './assets/audio/voices/act-08-tormenta-fx.mp3',
      act09EzerStory: './assets/audio/voices/act-09-cuento-ezer.mp3',
      act10SyrupFx: './assets/audio/voices/act-10-jarabe-fx.mp3',
      act11Clues: {
        spark: './assets/audio/voices/act-11-pista-chispa.mp3',
        chest: './assets/audio/voices/act-11-pista-pecho.mp3',
        blocks: './assets/audio/voices/act-11-pista-bloques.mp3',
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
    introMonsters: './assets/video/intro-monstruos.mp4',
    act07Kote: './assets/video/act-07-kote-oscuridad.mp4',
  },
};

export function buildActivityVoicePaths(activityId) {
  const num = String(activityId).padStart(2, '0');
  return {
    intro: `./assets/audio/voices/act-${num}-intro.mp3`,
    question: `./assets/audio/voices/act-${num}-question.mp3`,
    positive: `./assets/audio/voices/act-${num}-positive.mp3`,
    retry: `./assets/audio/voices/act-${num}-retry.mp3`,
    closing: `./assets/audio/voices/act-${num}-closing.mp3`,
  };
}
