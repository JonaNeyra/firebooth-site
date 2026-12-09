"""Variante del isologo: en vez de la base recta, el contorno de abajo es una curva que
rodea la base de las letras y del lente, a la misma distancia GAP que usan las plastas.

python3 brand/logo/plastas_curva.py   → brand/logo/concepts/n-curva*.svg y final/redes/*-curva-*
(importa plastas.py, que vuelve a escribir los mismos artes finales sin cambios)
"""
from __future__ import annotations

import contextlib
import io
import re
import subprocess
from pathlib import Path

import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter
from skimage.measure import find_contours

with contextlib.redirect_stdout(io.StringIO()):
    import plastas as P

F, RES, GAP, HALF = P.F, P.RES, P.GAP, P.HALF
xs, ys, vx, vy, nx, ny = P.xs, P.ys, P.vx, P.vy, P.nx, P.ny
text, dist_text, inside = P.text, P.dist_text, P.inside

D = GAP + HALF + 0.75  # centro del trazo: su borde queda a GAP (+ margen de redondeo)

# Lo más bajo de las letras en cada columna; entre letras se interpola
cols = np.where(text.any(axis=0))[0]
bottom_idx = np.array([np.where(text[:, j])[0].max() for j in cols])
ybot = np.interp(np.arange(nx), cols, vy + bottom_idx * RES)
lower = ys > ybot[None, :]

# Campo con signo de la flama (positivo dentro, al centro del trazo) y de la base curva
sdf_flame = np.where(inside, distance_transform_edt(inside), -distance_transform_edt(~inside)) * RES
# Por columna: el punto más bajo que aún queda a menos de D de una letra → la curva mínima.
# Se suaviza "hacia afuera" (máximo deslizante + gauss) para que no siga cada remate,
# y luego se asegura que nunca suba de la curva mínima.
near = lower & (dist_text < D)
yc = np.where(near.any(axis=0), vy + (ny - 1 - np.argmax(near[::-1], axis=0)) * RES, ybot)
W_PX = 14
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
ycs = gaussian_filter1d(maximum_filter1d(yc, int(W_PX / RES)), (W_PX / 3) / RES)
ycs = np.maximum(ycs, yc)
base = np.where(lower, ycs[None, :] - ys, np.inf)
field = np.minimum(sdf_flame, base)

ring = max(find_contours(field, 0.0), key=len)
poly = [(vx + x * RES, vy + y * RES) for y, x in ring[::2]]


def keep(p):
    i = int(round((p[1] - vy) / RES))
    j = int(round((p[0] - vx) / RES))
    if not (0 <= i < ny and 0 <= j < nx):
        return True
    return dist_text[i, j] > GAP + HALF - 0.01


flame_d = P.runs_of(poly, keep)

# Verificación de la separación de la curva a las letras (borde del trazo)
pts = np.array([p for p in poly if keep(p)])
i = np.clip(((pts[:, 1] - vy) / RES).round().astype(int), 0, ny - 1)
j = np.clip(((pts[:, 0] - vx) / RES).round().astype(int), 0, nx - 1)
low = pts[:, 1] > ybot[j] - 0.01
print("sep. mín. borde del trazo a letras (base): %.2f" % (dist_text[i, j][low].min() - HALF))

y_max = max(p[1] for p in poly) + HALF
x_min = min(min(p[0] for p in poly), F.G["x0"]) - HALF
x_max = max(max(p[0] for p in poly), F.G["xe"]) + HALF
y_min = min(p[1] for p in poly) - HALF
M = 12
VB = f"{x_min - M:.1f} {y_min - M:.1f} {x_max - x_min + 2 * M:.1f} {y_max - y_min + 2 * M:.1f}"
print("viewBox", VB)

stroke = lambda paint: (f'<path fill="none" stroke="{paint}" stroke-width="{F.SW}" '
                        f'stroke-linecap="round" stroke-linejoin="round" d="{flame_d}"/>')
letters = lambda ink: (f'<path fill="{ink}" d="{F.G["text"]}"/>'
                       f'<path fill="{ink}" fill-rule="evenodd" d="{F.G["lens"]}"/>')
plastas = P.paint
plastas_blanco = "".join(
    f'<path fill="#ffffff" fill-opacity="{o}" d="{P.d_of(p)}"/>' for (c, p), o in zip(P.layers, (0.14, 0.26, 0.42)) if p)

OUT = P.I.B.OUT
for suffix, ink, stops, bgc in (("", F.CARBON, F.FIRE_STOPS, F.CREMA), ("-oscuro", F.CREMA, F.FIRE_STOPS_DARK, F.CARBON)):
    body = F.gradient("fire", stops) + plastas + stroke("url(#fire)") + letters(ink)
    bg = f'<rect x="-1000" y="-1000" width="3000" height="3000" fill="{bgc}"/>'
    (OUT / f"n-curva{suffix}-fondo.svg").write_text(F.doc(VB, bg + body, "FireBooth"))

# Redes: fondo carbón, logo blanco, con plastas en blanco o a color
REDES = Path(__file__).parent / "final" / "redes"
vbx, vby, vbw, vbh = map(float, VB.split())
for kind, blobs in (("blanco", plastas_blanco), ("color", plastas)):
    inner = blobs + stroke("#ffffff") + letters("#ffffff")
    for name, W, H, lw, dy in (("perfil", 1080, 1080, 640, -8), ("portada", 1640, 624, 500, 0)):
        lh = lw * vbh / vbw
        x, y = (W - lw) / 2, (H - lh) / 2 + dy
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
               f'<rect width="{W}" height="{H}" fill="#141A1C"/>'
               f'<svg x="{x:.1f}" y="{y:.1f}" width="{lw:.1f}" height="{lh:.1f}" viewBox="{VB}">{inner}</svg></svg>')
        size = "1080" if name == "perfil" else "1640x624"
        stem = REDES / f"firebooth-{name}-curva-{kind}-{size}"
        stem.with_suffix(".svg").write_text(svg)
        subprocess.run(["rsvg-convert", "-o", str(stem.with_suffix(".png")), str(stem.with_suffix(".svg"))], check=True)
print("ok")
