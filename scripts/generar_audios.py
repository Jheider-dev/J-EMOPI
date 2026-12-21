"""
Generador automatizado de locuciones neuronales en espanol para EMOPI con edge-tts.
Produce archivos MP3 deterministas en ./assets/audio/voices/ sin redundancias
y genera un manifiesto de auditoria en ./assets/audio/voices/manifest.json.

Uso:
    python scripts/generar_audios.py
    python scripts/generar_audios.py --force
"""

import argparse
import asyncio
import json
import re
import sys
from pathlib import Path
import edge_tts

PRIMARY_VOICE = "es-PE-CamilaNeural"
FALLBACK_VOICE = "es-MX-DaliaNeural"
DEFAULT_RATE = "-8%"
MAX_CONCURRENCY = 4
MAX_RETRIES = 3

# Diccionario de pronunciacion aplicado solo a la sintesis (no altera textos de la UI)
PRONUNCIATION_MAP = [
    (r"\bEMOPI\b", "Emópi"),
    (r"\bCrash\b", "Crásh"),
    (r"\bSplash\b", "Esplásh"),
    (r"\bsnif\b", "esnif"),
    (r"\bAgg\b", "Agh"),
    (r"\bIuuuu\b", "Iúú"),
    (r"\bPuaj\b", "Puáj"),
    (r"\bPum\b", "Púm"),
    (r"\bTa-dán\b", "Ta dán"),
    (r"\b1\.ª\b", "primera"),
    (r"\b3\.ª\b", "tercera"),
]

# Frases excluidas intencionalmente (documentadas en el manifiesto)
EXCLUDED_ENTRIES = [
    {
        "reason": "Ya narrado dentro del video Act3_tristeza.mp4 (solo se sintetiza el aviso corto 'Escuchemos el cuento.').",
        "scope": "Actividad 3 · Historia completa de La lechera",
    },
    {
        "reason": "El texto visual 'Veamos el momento 1/2/3.' no se locuta automaticamente ni por boton; solo se lee la pregunta.",
        "scope": "Actividad 7 · Frases 'Veamos el momento 1/2/3.' e intro redundante",
    },
    {
        "reason": "Ya cubierto por el video Cuento de bienvenida.mp4 en la pantalla de los 6 monstruos.",
        "scope": "Pantalla 6 Monstruos · intro-monstruos-cuento y welcome-start",
    },
    {
        "reason": "Boton 'REGRESAR' eliminado de la pantalla de cierre (reemplazado por CONTINUAR / Repetir / Mapa).",
        "scope": "Cierre · btn-regresar",
    },
    {
        "reason": "Deduplicadas en q-como-te-sentiste.mp3 (compartida por Act. 2, 4, 8, 10 y 12) y q-como-crees-nino.mp3 (Act. 1 y 5).",
        "scope": "Preguntas repetidas en 7 actividades (5 archivos ahorrados)",
    },
    {
        "reason": "Efectos SFX (tap, success, retry, etc.) sintetizados limpiamente con Web Audio API sin depender de MP3 externos.",
        "scope": "SFX · assets/audio/sfx/*",
    },
]

# Inventario completo y deduplicado de locuciones -> ./assets/audio/voices/<id>.mp3
VOICE_INVENTORY = [
    # 1. Nombres cortos de las 6 emociones (barra inferior, portada, mapa)
    ("emo-alegria.mp3", "Alegría."),
    ("emo-tristeza.mp3", "Tristeza."),
    ("emo-sorpresa.mp3", "Sorpresa."),
    ("emo-miedo.mp3", "Miedo."),
    ("emo-asco.mp3", "Asco."),
    ("emo-ira.mp3", "Ira."),

    # 2. Tarjetas de la pasarela "Los 6 Monstruos de EMOPI"
    ("intro-monstruo-alegria.mp3", "Alegría. Solecito: Brilla y sonríe cuando algo bonito pasa."),
    ("intro-monstruo-tristeza.mp3", "Tristeza. Gotita: Necesita un abrazo suave cuando algo nos da pena."),
    ("intro-monstruo-sorpresa.mp3", "Sorpresa. Chispita: Abre mucho los ojos cuando pasa algo inesperado."),
    ("intro-monstruo-miedo.mp3", "Miedo. Sombrita: Nos avisa cuando algo nos asusta y busca protección."),
    ("intro-monstruo-asco.mp3", "Asco. Puchero: Arruga la nariz cuando algo huele o sabe mal."),
    ("intro-monstruo-ira.mp3", "Ira. Volcancito: Siente calor cuando algo molesta y respira para calmarse."),

    # 3. Preguntas deduplicadas compartidas
    ("q-como-te-sentiste.mp3", "¿Cómo te sentiste?"),
    ("q-como-crees-nino.mp3", "¿Cómo crees que se siente el niño?"),

    # 4. Actividad 1 (Alegria · 3.a persona)
    ("act-01-intro.mp3", "¡Hoy es la fiesta de cumpleaños de Mateo! Hay globos de colores, un pastel con velitas encendidas y todos sus amigos le cantan felices."),
    ("act-01-positive.mp3", "¡Muy bien! El niño siente Alegría porque está celebrando su cumpleaños con mucho cariño."),
    ("act-01-retry.mp3", "Mira su carita sonriente, los globos y su pastel de cumpleaños. ¿Qué emoción amarilla sentimos cuando estamos muy felices? ¡Inténtalo otra vez!"),
    ("act-01-closing.mp3", "¡Excelente! Reconociste la Alegría en la fiesta de cumpleaños. Cuando sentimos Alegría, sonreímos y disfrutamos compartir momentos lindos."),

    # 5. Actividad 2 (Alegria · 1.a persona)
    ("act-02-intro.mp3", "¡Ahora el protagonista eres tú! Todos aplauden a tu alrededor, te cantan cumpleaños feliz y soplas tus velitas con una gran sonrisa."),
    ("act-02-positive.mp3", "¡Sí! Sentiste mucha Alegría al celebrar y escuchar tu canción de cumpleaños."),
    ("act-02-retry.mp3", "Recuerda lo bonito que se siente cuando te cantan y celebran contigo. ¡Prueba tocando otra emoción!"),
    ("act-02-closing.mp3", "¡Bravo! Completaste la Zona Amarilla celebrando tu propia Alegría. Guardar recuerdos alegres llena nuestro corazón de luz y energía."),

    # 6. Actividad 3 (Tristeza · 3.a persona - video ya narrado)
    ("act-03-intro.mp3", "Escuchemos el cuento."),
    ("act-03-question.mp3", "¿Cómo se siente la niña?"),
    ("act-03-positive.mp3", "¡Así es! La niña siente Tristeza porque se rompió su cántaro y perdió su leche."),
    ("act-03-retry.mp3", "Mira sus lagrimitas y su carita decaída después del ¡Crash! ¡Splash!. ¿Cuál es la emoción azul? ¡Inténtalo de nuevo!"),
    ("act-03-closing.mp3", "¡Muy bien! Está bien sentirse triste cuando algo importante no sale como esperábamos. Sentir Tristeza es normal: podemos llorar un poquito y luego buscar consuelo."),

    # 7. Actividad 4 (Tristeza · 1.a persona)
    ("act-04-intro.mp3", "Estabas corriendo muy rápido en el parque, tropezaste con una piedrita y… ¡Pum! Te caíste y te lastimaste la rodilla. Escuchas un suave snif, snif."),
    ("act-04-positive.mp3", "¡Correcto! Cuando nos caemos y nos duele la rodilla es normal sentir Tristeza y querer un abrazo."),
    ("act-04-retry.mp3", "Piensa en cuando te raspas la rodilla y te salen lagrimitas suaves. ¿Qué emoción azul sientes? ¡Vuelve a intentarlo!"),
    ("act-04-closing.mp3", "¡Excelente! Completaste la Zona Azul. Cuando te lastimes o estés triste, siempre puedes pedir ayuda. Pedir un abrazo a mamá, papá o tu profesora te ayudará a sentirte seguro y mejor."),

    # 8. Actividad 5 (Sorpresa · 3.a persona)
    ("act-05-intro.mp3", "Rima ¡Qué sorpresa! En el circo el mago mueve su varita y del sombrero negro… ¡salta un conejo blanco! El niño abre grande los ojos y dice ¡Oh!"),
    ("act-05-gestos-listo.mp3", "¡Muy bien! Ojos grandes, cejas arriba y boca en O. Ahora elige la emoción abajo."),
    ("act-05-positive.mp3", "¡Súper! El niño siente Sorpresa porque no esperaba ver salir al conejo blanco del sombrero."),
    ("act-05-retry.mp3", "Mira sus ojos bien abiertos, cejas levantadas y boca en forma de O. ¿Qué emoción naranja es? ¡Inténtalo otra vez!"),
    ("act-05-closing.mp3", "¡Fantástico! Armaste la expresión de Sorpresa y ayudaste a descubrir cómo se sintió el niño en el circo. La Sorpresa aparece cuando ocurre algo mágico o inesperado."),

    # 9. Actividad 6 (Sorpresa · 1.a persona)
    ("act-06-intro.mp3", "Abres la puerta de entrada de tu casa y ves tres cajas de colores. De pronto, escuchas un ladrido suave: Guau, guau. ¿Qué habrá adentro?"),
    ("act-06-perrito-sorpresa.mp3", "¡Guau, guau! Abriste la caja y salió un perrito sorpresa. Ahora elige la emoción abajo."),
    ("act-06-question.mp3", "¿Cómo te sentiste al encontrar al perrito?"),
    ("act-06-positive.mp3", "¡Genial! Sentiste Sorpresa al abrir la caja y descubrir a un perrito tan tierno."),
    ("act-06-retry.mp3", "Piensa en ese instante inesperado cuando abres la caja y salta un perrito. ¿Qué emoción naranja es? ¡Prueba otra vez!"),
    ("act-06-closing.mp3", "¡Increíble! Completaste la Zona Naranja descubriendo al perrito sorpresa. Las sorpresas llegan de repente y nos hacen abrir grande los ojos y sonreír."),

    # 10. Actividad 7 (Miedo · 3.a persona · 3 momentos, sin 'Veamos el momento X.')
    ("act-07-m1-question.mp3", "¿Cómo se siente el gatito?"),
    ("act-07-m1-positive.mp3", "¡Muy bien! El gatito sintió Miedo al ver ojos en el tronco oscuro… ¡pero solo era un pollito!"),
    ("act-07-m1-retry.mp3", "Mira los ojos grandes del gatito frente al tronco oscuro. ¿Qué emoción morada siente?"),
    ("act-07-m2-question.mp3", "¿Cómo se siente el cerdito?"),
    ("act-07-m2-positive.mp3", "¡Excelente! El cerdito sintió Miedo en el ático oscuro… ¡y al iluminar solo era un ratoncito!"),
    ("act-07-m2-retry.mp3", "El ático está oscuro y el cerdito se sobresalta. ¿Cuál es la emoción morada? ¡Inténtalo otra vez!"),
    ("act-07-m3-question.mp3", "¿Cómo se siente el zorrito?"),
    ("act-07-m3-positive.mp3", "¡Bravo! El zorrito sintió Miedo en el cuarto oscuro… ¡y al mirar de cerca era un cachorrito!"),
    ("act-07-m3-retry.mp3", "El cuarto está oscuro y el zorrito duda al entrar. ¿Qué emoción morada siente?"),
    ("act-07-closing.mp3", "¡Valiente! Descubriste el Miedo en los tres momentos de En la oscuridad: el pollito, el ratón y el cachorrito. Sentir Miedo en la oscuridad es natural: encender la luz nos muestra que estamos seguros."),

    # 11. Actividad 8 (Miedo · 1.a persona)
    ("act-08-intro.mp3", "Estás en tu habitación oscura mirando la ventana: afuera suenan truenos, lluvia y viento fuerte. ¡La ventana se sacude un poquito y te tapas con tu cobija!"),
    ("act-08-positive.mp3", "¡Exacto! Es muy común sentir Miedo con la oscuridad, el viento y los truenos. Encender la lamparita nos calma."),
    ("act-08-retry.mp3", "Piensa en ese sustito cuando escuchas truenos fuertes en lo oscuro. ¿Qué emoción morada es? ¡Inténtalo de nuevo!"),
    ("act-08-closing.mp3", "¡Excelente! Completaste la Zona Morada junto a Sombrita. Cuando sientas Miedo de noche, puedes encender una luz suave y llamar a mamá o papá."),

    # 12. Actividad 9 (Asco · 3.a persona)
    ("act-09-intro.mp3", "Cuento La aventura de Alan en el Reino del Asco: al caminar por la calle y el parque, Alan ve basura acumulada con malos olores y mosquitos. ¡Se tapa la nariz, arruga el rostro y retrocede!"),
    ("act-09-question.mp3", "¿Cómo se siente el niño al ver y oler la basura?"),
    ("act-09-positive.mp3", "¡Correcto! Alan siente Asco al ver y oler la basura con mosquitos, y por eso se aleja para cuidarse."),
    ("act-09-retry.mp3", "Mira cómo se tapa la nariz, arruga la cara y se aleja de la basura y los mosquitos. ¿Qué emoción verde es? ¡Prueba otra vez!"),
    ("act-09-closing.mp3", "¡Muy bien! El Asco es como un escudo protector que nos avisa cuando algo está sucio o huele mal. Alejarnos de la basura y lavarnos las manos nos mantiene sanos y fuertes."),

    # 13. Actividad 10 (Asco · 1.a persona + 5 reacciones)
    ("act-10-intro.mp3", "Estás sentado en la mesa del comedor y se acerca una cuchara con jarabe de sabor muy desagradable. ¡Te apartas arrugando la nariz! Toca las reacciones para escucharlas."),
    ("act-10-reaccion-no-me-gusta.mp3", "¡No me gusta!"),
    ("act-10-reaccion-agg.mp3", "¡Agg!"),
    ("act-10-reaccion-iuuuu.mp3", "¡Iuuuu!"),
    ("act-10-reaccion-puaj.mp3", "¡Puaj!"),
    ("act-10-reaccion-guacala.mp3", "¡Guácala!"),
    ("act-10-positive.mp3", "¡Así es! Sentiste Asco al apartarte de la cuchara con jarabe. Ahora tomas un poquito de agua y vuelve la calma."),
    ("act-10-retry.mp3", "Piensa en esa reacción de apartarte y decir ¡Puaj! o ¡Guácala! cuando algo sabe mal. ¡Inténtalo otra vez!"),
    ("act-10-closing.mp3", "¡Genial! Completaste la Zona Verde. Después del mal sabor, tomar agua fresca nos devuelve una leve sonrisa. Respirar, tomar un sorbito de agua y sonreír nos ayuda a pasar rápido el sabor desagradable."),

    # 14. Actividad 11 (Ira · 3.a persona + 3 pistas)
    ("act-11-intro.mp3", "Un niño está jugando feliz en el parque, pero su mamá le pide volver a casa. Él se molesta mucho y sobre su cabeza crece una nube oscura de tormenta."),
    ("act-11-question.mp3", "¿Cómo se siente el niño?"),
    ("act-11-pista-nube.mp3", "Cuando algo nos molesta mucho, parece que creciera una nube oscura de tormenta."),
    ("act-11-pista-pecho.mp3", "Sentir ira es normal y hace latir rápido el pecho, pero respirar ayuda a enfriarlo."),
    ("act-11-pista-manos.mp3", "Golpear o romper cosas no ayuda; podemos hablar con calma con mamá o papá."),
    ("act-11-positive.mp3", "¡Exacto! El niño siente Ira porque quería seguir jugando en el parque. Sentir ira es normal, pero golpear o romper no ayuda."),
    ("act-11-retry.mp3", "Mira la nube oscura de tormenta, su ceño fruncido y sus manos tensas. ¿Qué emoción roja es? ¡Inténtalo de nuevo!"),
    ("act-11-closing.mp3", "¡Muy bien! Sentir Ira es normal cuando algo nos molesta, pero golpear o romper cosas nunca ayuda. Podemos decir con palabras lo que sentimos y respirar profundo para calmar la tormenta."),

    # 15. Actividad 12 (Ira · 1.a persona + 3 pistas + 3 pasos de respiracion)
    ("act-12-intro.mp3", "Estabas armando una torre enorme con tus bloques favoritos y… ¡paf! Se derrumbó toda. Sientes calor rojo en la cara, crece una nube de tormenta arriba y dices: ¡Oh no, mi torre se cayó!"),
    ("act-12-pista-mejillas.mp3", "Las mejillas se ponen rojas y calientes cuando se cae nuestra torre favorita."),
    ("act-12-pista-ceno.mp3", "El ceño se frunce cuando sentimos frustración y enojo."),
    ("act-12-pista-punos.mp3", "Los puños se aprietan fuerte; soltar las manos y respirar calma la tormenta."),
    ("act-12-positive.mp3", "¡Bravo! Sentiste Ira y frustración al caerse tus bloques favoritos. Ahora vamos a calmar la tormenta respirando profundo."),
    ("act-12-retry.mp3", "Fíjate en el calor rojo de las mejillas, el ceño fruncido, los puños apretados y la nube de tormenta. ¿Qué emoción roja es?"),
    ("act-12-closing.mp3", "¡Lo lograste! Calmar la tormenta con respiración profunda te ayuda a volver a armar tu torre con tranquilidad. Inhala lento como oliendo una flor y exhala suave como soplando una nube."),
    ("act-12-respira-1.mp3", "Inhala despacito... exhala suave."),
    ("act-12-respira-2.mp3", "¡Qué bien! La nube se hace pequeña."),
    ("act-12-respira-3.mp3", "¡Tormenta calmada! Tu corazón está tranquilo."),
]


def apply_pronunciation(text: str) -> str:
    spoken = text
    for pattern, replacement in PRONUNCIATION_MAP:
        spoken = re.sub(pattern, replacement, spoken)
    return spoken.strip()


async def synthesize_one(
    sem: asyncio.Semaphore,
    filename: str,
    text: str,
    out_dir: Path,
    force: bool,
    rate: str,
):
    dest = out_dir / filename
    if not force and dest.exists() and dest.stat().st_size > 0:
        return {
            "file": filename,
            "status": "skipped",
            "bytes": dest.stat().st_size,
            "voice": "existing",
        }

    spoken_text = apply_pronunciation(text)
    voices_to_try = [PRIMARY_VOICE, FALLBACK_VOICE]

    async with sem:
        last_error = None
        for voice in voices_to_try:
            for attempt in range(1, MAX_RETRIES + 1):
                try:
                    comm = edge_tts.Communicate(spoken_text, voice=voice, rate=rate)
                    await comm.save(str(dest))
                    if dest.exists() and dest.stat().st_size > 0:
                        return {
                            "file": filename,
                            "status": "generated",
                            "bytes": dest.stat().st_size,
                            "voice": voice,
                        }
                    last_error = "Archivo vacio tras guardar"
                except Exception as exc:
                    last_error = str(exc)
                    await asyncio.sleep(0.6 * attempt)

        if dest.exists() and dest.stat().st_size == 0:
            dest.unlink(missing_ok=True)
        return {
            "file": filename,
            "status": "failed",
            "bytes": 0,
            "voice": None,
            "error": last_error or "Error desconocido",
        }


async def run_generation(out_dir: Path, force: bool, rate: str):
    out_dir.mkdir(parents=True, exist_ok=True)

    # Validar nombres unicos y deterministas
    seen = set()
    for fname, _ in VOICE_INVENTORY:
        if not re.fullmatch(r"[a-z0-9-]+\.mp3", fname):
            raise ValueError(f"Nombre invalido (solo minusculas, numeros y guiones): {fname}")
        if fname in seen:
            raise ValueError(f"Nombre duplicado en inventario: {fname}")
        seen.add(fname)

    sem = asyncio.Semaphore(MAX_CONCURRENCY)
    tasks = [
        synthesize_one(sem, fname, text, out_dir, force, rate)
        for fname, text in VOICE_INVENTORY
    ]
    results = await asyncio.gather(*tasks)

    generated = [r for r in results if r["status"] == "generated"]
    skipped = [r for r in results if r["status"] == "skipped"]
    failed = [r for r in results if r["status"] == "failed"]
    total_bytes = sum(r["bytes"] for r in results)

    manifest = {
        "primaryVoice": PRIMARY_VOICE,
        "fallbackVoice": FALLBACK_VOICE,
        "rate": rate,
        "summary": {
            "total": len(results),
            "generated": len(generated),
            "skipped": len(skipped),
            "failed": len(failed),
            "totalBytes": total_bytes,
        },
        "excluded": EXCLUDED_ENTRIES,
        "files": results,
    }

    manifest_path = out_dir / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    print("=" * 60)
    print(f"EMOPI Audio Generator ({PRIMARY_VOICE}, rate={rate})")
    print(f"Total: {len(results)} | Generados: {len(generated)} | Omitidos: {len(skipped)} | Fallidos: {len(failed)}")
    print(f"Tamano total: {total_bytes / 1024:.1f} KB | Manifiesto: {manifest_path}")
    print("=" * 60)

    if failed:
        for item in failed:
            print(f"FALLO {item['file']}: {item.get('error')}")
        sys.exit(1)


def main():
    parser = argparse.ArgumentParser(description="Genera las locuciones MP3 de EMOPI con edge-tts.")
    parser.add_argument("--force", action="store_true", help="Regenera todos los archivos aunque ya existan.")
    parser.add_argument("--rate", default=DEFAULT_RATE, help="Velocidad de habla edge-tts (default: -8%%).")
    args = parser.parse_args()

    project_root = Path(__file__).resolve().parent.parent
    out_dir = project_root / "assets" / "audio" / "voices"
    asyncio.run(run_generation(out_dir, force=args.force, rate=args.rate))


if __name__ == "__main__":
    main()
