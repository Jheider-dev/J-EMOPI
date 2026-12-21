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
- `assets/audio/emotions/`: `alegria.mp3`, `tristeza.mp3`, `sorpresa.mp3`, `miedo.mp3`, `asco.mp3`, `ira.mp3`
- `assets/audio/voices/`:
  - `btn-regresar.mp3` (locución del botón REGRESAR al volver al mapa)
  - Narraciones por etapa (`act-01-intro.mp3`..`act-12-closing.mp3`)
  - Act. 6: `act-06-ladrido.mp3`, `act-06-perrito-sorpresa.mp3`
  - Act. 7: `act-07-cancion-oscuridad.mp3`, `act-07-momento-1-gatito.mp3`, `act-07-momento-2-cerdito.mp3`, `act-07-momento-3-zorrito.mp3`
  - Act. 8: `act-08-tormenta-fx.mp3`
  - Act. 9: `act-09-cuento-alan.mp3`
  - Act. 10: `act-10-reaccion-no-me-gusta.mp3`, `act-10-reaccion-agg.mp3`, `act-10-reaccion-iuuuu.mp3`, `act-10-reaccion-puaj.mp3`, `act-10-reaccion-guacala.mp3`
  - Act. 11: `act-11-cancion-tormenta.mp3`, `act-11-pista-nube.mp3`, `act-11-pista-pecho.mp3`, `act-11-pista-manos.mp3`
  - Act. 12: `act-12-pista-mejillas.mp3`, `act-12-pista-ceno.mp3`, `act-12-pista-punos.mp3`, `act-12-respira-1..3.mp3`
- `assets/audio/sfx/`: `tap.mp3`, `success.mp3`, `retry.mp3`, `celebration.mp3`, `magic.mp3`, `bark.mp3`, `storm.mp3`, `yuck.mp3`, `spark.mp3`, `breathe.mp3`
- `assets/video/`:
  - Videos de introducción (una sola reproducción con transición automática al video principal en bucle): `Act5_sorpresa_introduccion.mp4`, `Act11_ira_introduccion.mp4`
  - Videos de los 3 momentos de la Actividad 7 (en bucle por momento): `Act7_miedo_m1.mp4`, `Act7_miedo_m2.mp4`, `Act7_miedo_m3.mp4`
  - Escenas principales en bucle (12 actividades integradas): `Act1_alegria.mp4`, `Act2_alegria.mp4`, `Act3_tristeza.mp4`, `Act4_tristeza.mp4`, `Act5_sorpresa.mp4`, `Act6_sorpresa.mp4`, `Act8_tristeza.mp4`, `Act9_asco.mp4`, `Act10_asco.mp4`, `Act11_ira.mp4`, `Act12_ira.mp4`
  - Video de bienvenida (Los 6 Monstruos): `Cuento de bienvenida.mp4`
