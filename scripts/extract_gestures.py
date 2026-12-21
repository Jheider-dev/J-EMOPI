"""
Recorta y limpia los 6 gestos faciales/corporales de la lámina 2x3 de EMOPI
y los guarda como PNG transparentes (512x512) en ./assets/images/gestures/.

Uso:
    python scripts/extract_gestures.py ruta/a/la_lamina.jpg
"""

import math
import sys
from collections import deque
from pathlib import Path
from PIL import Image

GESTURE_GRID = [
    (0, 0, "ojos-abiertos.png"),
    (0, 1, "cejas-arriba.png"),
    (0, 2, "boca-en-o.png"),
    (1, 0, "taparse-la-nariz.png"),
    (1, 1, "fruncir-el-ceno.png"),
    (1, 2, "sacar-la-lengua.png"),
]

# Regiones interiores (proporcionales) dentro de cada tarjeta y debajo de su título
COL_BOUNDS = [
    (0.062, 0.312),
    (0.375, 0.625),
    (0.688, 0.938),
]
ROW_BOUNDS = [
    (0.150, 0.462),
    (0.615, 0.928),
]

OUTPUT_SIZE = 512
PADDING_RATIO = 0.08


def rgb_dist(c1, c2):
    dr = c1[0] - c2[0]
    dg = c1[1] - c2[1]
    db = c1[2] - c2[2]
    return math.sqrt(dr * dr + dg * dg + db * db)


def sample_card_bg(img_rgb):
    w, h = img_rgb.size
    pts = [
        (4, 4), (w - 5, 4), (4, h - 5), (w - 5, h - 5),
        (w // 2, 4), (w // 2, h - 5), (4, h // 2), (w - 5, h // 2),
    ]
    samples = [img_rgb.getpixel(p) for p in pts]
    rs = sorted(c[0] for c in samples)
    gs = sorted(c[1] for c in samples)
    bs = sorted(c[2] for c in samples)
    mid = len(samples) // 2
    return (rs[mid], gs[mid], bs[mid])


def remove_card_background(crop_rgb, bg_dist=20.0, feather_dist=38.0):
    w, h = crop_rgb.size
    bg = sample_card_bg(crop_rgb)
    rgba = crop_rgb.convert("RGBA")
    px = rgba.load()

    visited = [[False] * w for _ in range(h)]
    is_bg = [[False] * w for _ in range(h)]
    queue = deque()

    def try_seed(x, y):
        if visited[y][x]:
            return
        r, g, b, _ = px[x, y]
        if rgb_dist((r, g, b), bg) <= bg_dist:
            visited[y][x] = True
            is_bg[y][x] = True
            queue.append((x, y))

    for x in range(w):
        try_seed(x, 0)
        try_seed(x, h - 1)
    for y in range(h):
        try_seed(0, y)
        try_seed(w - 1, y)

    while queue:
        cx, cy = queue.popleft()
        px[cx, cy] = (0, 0, 0, 0)
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if rgb_dist((r, g, b), bg) <= bg_dist:
                    visited[ny][nx] = True
                    is_bg[ny][nx] = True
                    queue.append((nx, ny))

    # Suavizado anti-halo de 2 pasadas en pixeles adyacentes al fondo eliminado
    for _ in range(2):
        newly_soft = []
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                if is_bg[y][x]:
                    continue
                if is_bg[y - 1][x] or is_bg[y + 1][x] or is_bg[y][x - 1] or is_bg[y][x + 1]:
                    r, g, b, a = px[x, y]
                    d = rgb_dist((r, g, b), bg)
                    if d < feather_dist:
                        ratio = max(0.0, min(1.0, (d - bg_dist * 0.75) / (feather_dist - bg_dist * 0.75)))
                        new_a = int(a * ratio)
                        newly_soft.append((x, y, (r, g, b, new_a), new_a < 18))
        for x, y, val, mark_bg in newly_soft:
            px[x, y] = (0, 0, 0, 0) if mark_bg else val
            if mark_bg:
                is_bg[y][x] = True

    return rgba


def center_on_square(rgba_img, size=OUTPUT_SIZE, padding_ratio=PADDING_RATIO):
    alpha = rgba_img.getchannel("A")
    mask = alpha.point(lambda a: 255 if a > 20 else 0)
    bbox = mask.getbbox()
    if not bbox:
        return Image.new("RGBA", (size, size), (0, 0, 0, 0))

    cropped = rgba_img.crop(bbox)
    cw, ch = cropped.size
    inner = int(size * (1 - padding_ratio * 2))
    scale = min(inner / cw, inner / ch)
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))

    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    offset_x = (size - nw) // 2
    offset_y = (size - nh) // 2
    canvas.paste(resized, (offset_x, offset_y), resized)
    return canvas


def extract_gestures(source_path, out_dir):
    img = Image.open(source_path).convert("RGB")
    w, h = img.size
    out_dir.mkdir(parents=True, exist_ok=True)

    for row, col, filename in GESTURE_GRID:
        x0 = int(w * COL_BOUNDS[col][0])
        x1 = int(w * COL_BOUNDS[col][1])
        y0 = int(h * ROW_BOUNDS[row][0])
        y1 = int(h * ROW_BOUNDS[row][1])

        cell = img.crop((x0, y0, x1, y1))
        clean = remove_card_background(cell)
        final = center_on_square(clean)
        dest = out_dir / filename
        final.save(dest, "PNG", optimize=True)
        print(f"OK {dest} ({final.size[0]}x{final.size[1]})")


def main():
    if len(sys.argv) < 2:
        print("Uso: python scripts/extract_gestures.py <ruta_imagen>")
        sys.exit(1)

    source = Path(sys.argv[1])
    if not source.exists():
        print(f"No se encontro la imagen: {source}")
        sys.exit(1)

    project_root = Path(__file__).resolve().parent.parent
    out_dir = project_root / "assets" / "images" / "gestures"
    extract_gestures(source, out_dir)


if __name__ == "__main__":
    main()
