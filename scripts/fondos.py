#!/usr/bin/env python3
"""Genera src/lib/cardBackgrounds.json: los colores de las orillas de cada carta.

La app rellena con ellos lo que la imagen no cubre de su casilla. Hay que ejecutarlo cada vez que
cambien las imágenes: python3 scripts/fondos.py (necesita Pillow).
"""
import json
from pathlib import Path
from statistics import median

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SETS = ('cartas_ejemplo', 'original')
STOPS = 12  # colores por orilla, de arriba a abajo
EXTENSIONS = {'.png', '.jpg', '.jpeg', '.webp', '.avif'}


def edge(image: Image.Image, left: int, right: int) -> list[str]:
    """Color mediano de cada tramo de la orilla: ignora líneas y texturas sueltas."""
    colors = []
    for i in range(STOPS):
        center = i / (STOPS - 1) * image.height
        half = image.height / (STOPS - 1) / 4
        box = (left, max(0, int(center - half)), right, min(image.height, int(center + half)))
        pixels = list(image.crop(box).convert('RGB').getdata())
        colors.append('#%02x%02x%02x' % tuple(int(median(p[c] for p in pixels)) for c in range(3)))
    return colors


result = {}
for name in SETS:
    result[name] = {}
    for path in sorted((ROOT / 'public' / name).iterdir()):
        if path.suffix.lower() in EXTENSIONS:
            image = Image.open(path)
            strip = max(1, image.width // 60)
            result[name][path.name] = [edge(image, 0, strip), edge(image, image.width - strip, image.width)]

out = ROOT / 'src' / 'lib' / 'cardBackgrounds.json'
rows = [
    f'  "{name}": {{\n' + ',\n'.join(f'    "{f}": {json.dumps(c)}' for f, c in files.items()) + '\n  }'
    for name, files in result.items()
]
out.write_text('{\n' + ',\n'.join(rows) + '\n}\n')
print({name: len(files) for name, files in result.items()})
