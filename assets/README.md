# Recursos Multimedia de EMOPI (`assets/`)

Todas las rutas están centralizadas en `src/data/assetsConfig.js`.
Cuando coloques los archivos definitivos con estos nombres exactos, la aplicación los cargará automáticamente (reemplazando los SVG/audios simulados sin modificar el motor):

- `assets/images/emotions/`: `alegria.png`, `tristeza.png`, `sorpresa.png`, `miedo.png`, `asco.png`, `ira.png` *(ya recortados con fondo transparente vía `scripts/extract_emotions.py`)*
- `assets/images/gestures/`: `ojos-abiertos.png`, `cejas-arriba.png`, `boca-en-o.png`, `taparse-la-nariz.png`, `fruncir-el-ceno.png`, `sacar-la-lengua.png` *(ya recortados con fondo transparente vía `scripts/extract_gestures.py`)*
- `assets/images/scenes/`:
  - `act-01-cumpleanos-3p.png` (Alegría · 3.ª persona)
  - `act-02-cumpleanos-1p.png` (Alegría · 1.ª persona)
  - `act-03-lechera-3p.png` (Tristeza · 3.ª persona · La lechera)
  - `act-04-parque-1p.png` (Tristeza · 1.ª persona · Caída en el parque)
  - `act-05-mago-conejo-3p.png` (Sorpresa · 3.ª persona · Circo)
  - `act-06-cajas-perrito-1p.png` (Sorpresa · 1.ª persona · Tres cajas y perrito sorpresa)
  - `act-07-oscuridad-3p.png` (Miedo · 3.ª persona · En la oscuridad en 3 momentos)
  - `act-08-tormenta-1p.png` (Miedo · 1.ª persona · Habitación y tormenta)
  - `act-09-alan-basura-3p.png` (Asco · 3.ª persona · La aventura de Alan en el Reino del Asco)
  - `act-10-jarabe-1p.png` (Asco · 1.ª persona · Comedor, cuchara con jarabe y calma)
  - `act-11-parque-tormenta-3p.png` (Ira · 3.ª persona · Parque con mamá y nube de tormenta)
  - `act-12-bloques-tormenta-1p.png` (Ira · 1.ª persona · Torre de bloques caída y tormenta)
- `assets/images/ui/`: `icon-emopi.svg` y adornos del mapa
- `assets/audio/voices/`: **88 locuciones neuronales en español** generadas con `edge-tts` (`es-PE-CamilaNeural`, `rate="-8%"`) vía `python scripts/generar_audios.py` y auditadas en `assets/audio/voices/manifest.json`:
  - Emociones cortas: `emo-{alegria,tristeza,sorpresa,miedo,asco,ira}.mp3`
  - Pasarela de los 6 monstruos: `intro-monstruo-{alegria,tristeza,sorpresa,miedo,asco,ira}.mp3`
  - Preguntas deduplicadas: `q-como-te-sentiste.mp3` (Act. 2, 4, 8, 10, 12) y `q-como-crees-nino.mp3` (Act. 1, 5)
  - Etapas por actividad (`act-01..12-*`, incluyendo los 3 momentos de Act. 7, reacciones de Act. 10, pistas de Act. 11–12 y respiración de Act. 12)
- `assets/audio/sfx/`: los efectos cortos (`tap`, `success`, `retry`, `celebration`, `magic`, `bark`, `storm`, `yuck`, `spark`, `breathe`) se sintetizan directamente con Web Audio API sin depender de archivos externos ni generar 404.
- `assets/video/`:
  - Videos de introducción (una sola reproducción con transición automática al video principal en bucle): `Act5_sorpresa_introduccion.mp4`, `Act11_ira_introduccion.mp4`
  - Videos de los 3 momentos de la Actividad 7 (en bucle por momento): `Act7_miedo_m1.mp4`, `Act7_miedo_m2.mp4`, `Act7_miedo_m3.mp4`
  - Escenas principales en bucle (12 actividades integradas): `Act1_alegria.mp4`, `Act2_alegria.mp4`, `Act3_tristeza.mp4`, `Act4_tristeza.mp4`, `Act5_sorpresa.mp4`, `Act6_sorpresa.mp4`, `Act8_tristeza.mp4`, `Act9_asco.mp4`, `Act10_asco.mp4`, `Act11_ira.mp4`, `Act12_ira.mp4`
  - Video de bienvenida (Los 6 Monstruos): `Cuento de bienvenida.mp4`
