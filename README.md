# EMOPI · El mundo de las seis emociones

Aplicación educativa interactiva **mobile-first** dirigida a niños y niñas de 5 años (Educación Inicial) para fortalecer el reconocimiento y la regulación de las seis emociones básicas de Paul Ekman: **Alegría, Tristeza, Sorpresa, Miedo, Asco e Ira**.

## Estructura del proyecto

```text
.
├── index.html
├── manifest.json              # Configuración PWA (rutas relativas ./)
├── sw.js                      # Service Worker offline-first
├── capacitor.config.json      # Configuración base para empaquetado Android (APK)
├── package.json
├── scripts/
│   └── prepare-apk.mjs        # Genera la carpeta ./www lista para Capacitor
├── styles/
│   ├── tokens.css
│   ├── base.css
│   ├── components.css
│   └── screens.css
├── src/
│   ├── main.js
│   ├── data/
│   │   ├── appConfig.js       # Bandera de modo demo/placeholders (?demo=1 o modal ⚙️)
│   │   ├── assetsConfig.js    # Rutas centralizadas de imágenes, audios y videos
│   │   ├── emotions.js
│   │   └── activities.js      # Las 12 actividades (Inicio, Desarrollo y Cierre)
│   ├── state/
│   │   └── sessionState.js
│   ├── services/
│   │   ├── audioManager.js
│   │   └── mediaLoader.js     # Carga progresiva de <img> y <video> con fallback limpio
│   ├── utils/
│   │   └── touchGuard.js
│   ├── components/
│   ├── engine/
│   └── screens/
└── assets/                    # Carpeta drop-in para los recursos multimedia definitivos
```

## Cómo ejecutar en web local

```powershell
python -m http.server 8080
```

Abre `http://localhost:8080` en tu navegador (o `http://localhost:8080/?demo=1` para activar directamente el modo demo/placeholders con rutas visibles). También puedes alternar el **Modo demo / placeholders** desde el botón **`⚙️`** del mapa.

## Cómo conectar los archivos multimedia definitivos

1. Coloca tus archivos finales respetando las rutas centralizadas en `src/data/assetsConfig.js` (y documentadas en `assets/README.md`):
   - **Imágenes:** `assets/images/avatars/`, `assets/images/monsters/`, `assets/images/scenes/`
   - **Audios y voces:** `assets/audio/emotions/`, `assets/audio/voices/`, `assets/audio/sfx/`
   - **Videos:** `assets/video/intro-monstruos.mp4` y `assets/video/act-07-kote-oscuridad.mp4`
2. Verifica que el **Modo demo / placeholders** esté en **OFF** (valor por defecto): la app detectará y reproducirá automáticamente imágenes, audios y `<video>` reales, manteniendo los SVG y voces visuales como respaldo seguro si algún archivo aún falta.

## Cómo empaquetar como APK Android (Capacitor)

Todas las rutas son relativas (`./`) para funcionar tanto en web como dentro del WebView local de Android:

```powershell
# 1. Instalar Capacitor (solo la primera vez)
npm install @capacitor/core @capacitor/cli @capacitor/android

# 2. Copiar la app web limpia hacia ./www
npm run prepare:apk

# 3. Crear proyecto Android (solo la primera vez) y sincronizar
npx cap add android
npx cap sync android

# 4. Abrir en Android Studio para compilar el APK (Build > Build Bundle(s) / APK(s))
npx cap open android
```
