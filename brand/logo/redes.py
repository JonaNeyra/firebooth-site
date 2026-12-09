"""Imágenes para redes (WhatsApp, Instagram, Facebook, TikTok): fondo carbón de la página y logo en blanco.
Tres versiones: solo contorno, plastas en tonos de blanco y plastas a color.

python3 brand/logo/redes.py   → brand/logo/final/redes/*.svg y *.png
(importa plastas.py, que vuelve a escribir los artes finales)
"""
from __future__ import annotations

import contextlib
import io
import subprocess
from pathlib import Path

with contextlib.redirect_stdout(io.StringIO()):
    import plastas as P

F = P.F
BG = "#141A1C"
VB = P.VB2
_, _, vbw, vbh = map(float, VB.split())

stroke = (f'<path fill="none" stroke="#ffffff" stroke-width="{F.SW}" '
          f'stroke-linecap="round" stroke-linejoin="round" d="{P.flame_d}"/>')
letters = (f'<path fill="#ffffff" d="{F.G["text"]}"/>'
           f'<path fill="#ffffff" fill-rule="evenodd" d="{F.G["lens"]}"/>')
blanco = "".join(f'<path fill="#ffffff" fill-opacity="{o}" d="{P.d_of(p)}"/>'
                 for (_, p), o in zip(P.layers, (0.14, 0.26, 0.42)) if p)

VERSIONS = {"": "", "-plastas-blanco": blanco, "-plastas-color": P.paint}
FORMATS = (("perfil", "1080", 1080, 1080, 640, -8), ("portada", "1640x624", 1640, 624, 500, 0))

OUT = Path(__file__).parent / "final" / "redes"
OUT.mkdir(exist_ok=True)
for tag, blobs in VERSIONS.items():
    for name, size, W, H, lw, dy in FORMATS:
        lh = lw * vbh / vbw
        x, y = (W - lw) / 2, (H - lh) / 2 + dy
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
               f'<rect width="{W}" height="{H}" fill="{BG}"/>'
               f'<svg x="{x:.1f}" y="{y:.1f}" width="{lw:.1f}" height="{lh:.1f}" viewBox="{VB}">'
               f'{blobs}{stroke}{letters}</svg></svg>')
        stem = OUT / f"firebooth-{name}{tag}-{size}"
        Path(f"{stem}.svg").write_text(svg)
        subprocess.run(["rsvg-convert", "-o", f"{stem}.png", f"{stem}.svg"], check=True)
        print(stem.name)
