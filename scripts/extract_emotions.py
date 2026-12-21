"""
Extrae y limpia los 6 monstruos de EMOPI desde una cuadricula 2x3 sobre fondo blanco,
eliminando el titulo superior, las etiquetas inferiores y el fondo exterior mediante
flood-fill desde los bordes (preservando brillos blancos en ojos, lagrimas y colmillos).

Uso:
  python scripts/extract_emotions.py <ruta_imagen_origen>
"""

import sys
from collections import deque
from pathlib import Path
from PIL import Image

GRID_LAYOUT = [
    # (nombre, col, row)
    ("alegria", 0, 0),
    ("tristeza", 1, 0),
    ("sorpresa", 2, 0),
    ("miedo", 0, 1),
    ("asco", 1, 1),
    ("ira", 2, 1),
]

# Recortes relativos (x0, x1) por columna y (y0, y1) por fila
# Excluye el titulo superior y las etiquetas inferiores de texto
COL_BOUNDS = [
    (0.03, 0.34),
    (0.34, 0.66),
    (0.66, 0.97),
]

ROW_BOUNDS = [
    (0.145, 0.482),
    (0.570, 0.910),
]


def is_bg_white(r, g, b, threshold=236, max_diff=20):
    return r >= threshold and g >= threshold and b >= threshold and (max(r, g, b) - min(r, g, b)) <= max_diff


def remove_exterior_white(crop_rgba: Image.Image) -> Image.Image:
    w, h = crop_rgba.size
    pixels = crop_rgba.load()
    visited = [[False] * w for _ in range(h)]
    queue = deque()

    def try_seed(x, y):
        if 0 <= x < w and 0 <= y < h and not visited[y][x]:
            r, g, b, a = pixels[x, y]
            if is_bg_white(r, g, b):
                visited[y][x] = True
                queue.append((x, y))

    # Semillas en todo el perimetro de la celda
    for x in range(w):
        try_seed(x, 0)
        try_seed(x, h - 1)
    for y in range(h):
        try_seed(0, y)
        try_seed(w - 1, y)

    # Flood-fill BFS 4-conectado del fondo exterior blanco
    while queue:
        cx, cy = queue.popleft()
        pixels[cx, cy] = (255, 255, 255, 0)
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                r, g, b, a = pixels[nx, ny]
                if is_bg_white(r, g, b, threshold=226, max_diff=26):
                    visited[ny][nx] = True
                    queue.append((nx, ny))

    # Suavizado anti-halo de 1px en el borde colindante con transparencia
    edge_adjust = []
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = pixels[x, y]
            if a == 0:
                continue
            has_transparent_neighbor = (
                pixels[x + 1, y][3] == 0
                or pixels[x - 1, y][3] == 0
                or pixels[x, y + 1][3] == 0
                or pixels[x, y - 1][3] == 0
            )
            if has_transparent_neighbor:
                lum = (r + g + b) / 3.0
                spread = max(r, g, b) - min(r, g, b)
                if lum > 215 and spread < 28:
                    alpha = max(0, min(255, int((248 - lum) * 6.5)))
                    edge_adjust.append((x, y, (r, g, b, alpha)))

    for x, y, rgba in edge_adjust:
        pixels[x, y] = rgba

    return crop_rgba


def center_on_square(img: Image.Image, target_size=512, pad_ratio=0.07) -> Image.Image:
    bbox = img.getbbox()
    if not bbox:
        return Image.new("RGBA", (target_size, target_size), (0, 0, 0, 0))
    trimmed = img.crop(bbox)
    tw, th = trimmed.size
    inner = int(target_size * (1 - pad_ratio * 2))
    scale = min(inner / tw, inner / th)
    nw, nh = max(1, int(round(tw * scale))), max(1, int(round(th * scale)))
    resized = trimmed.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (target_size, target_size), (0, 0, 0, 0))
    ox = (target_size - nw) // 2
    oy = (target_size - nh) // 2
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def extract_all(source_path: Path, out_dir: Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    src = Image.open(source_path).convert("RGBA")
    w, h = src.size
    print(f"Source image: {w}x{h}")

    for name, col, row in GRID_LAYOUT:
        x0 = int(w * COL_BOUNDS[col][0])
        x1 = int(w * COL_BOUNDS[col][1])
        y0 = int(h * ROW_BOUNDS[row][0])
        y1 = int(h * ROW_BOUNDS[row][1])

        cell = src.crop((x0, y0, x1, y1))
        cleaned = remove_exterior_white(cell)
        final_png = center_on_square(cleaned, target_size=512, pad_ratio=0.06)

        dest = out_dir / f"{name}.png"
        final_png.save(dest, "PNG", optimize=True)
        print(f"Saved {dest} ({final_png.size[0]}x{final_png.size[1]})")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Uso: python scripts/extract_emotions.py <ruta_imagen_origen>")
        sys.exit(1)
    src_file = Path(sys.argv[1])
    output_dir = Path("assets/images/emotions")
    extract_all(src_file, output_dir)
