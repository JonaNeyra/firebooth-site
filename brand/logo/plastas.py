"""Isologo con plastas (versión 3) y una sola distancia GAP en todo el dibujo:
  · entre las plastas y el contorno de la flama,
  · entre las plastas y las letras (las plastas rodean la silueta de cada letra),
  · entre los extremos del contorno y las letras.

Todo se calcula en el espacio del SVG final con campos de distancia.
python3 brand/logo/plastas.py   → brand/logo/concepts/n-plastas*.svg
"""
from __future__ import annotations

import contextlib
import io
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from matplotlib.image import imread
from matplotlib.path import Path as MPath
from scipy.ndimage import distance_transform_edt, gaussian_filter
from skimage.measure import find_contours

with contextlib.redirect_stdout(io.StringIO()):
    import final as F
    import insignia as I

RED, ORANGE, GOLD = "#E8322B", "#FF6A2B", "#FFB347"
GAP = 6.5            # px del SVG (el logo mide ~368 de ancho)
HALF = F.SW / 2      # medio grueso del contorno
RES = 0.25           # px del SVG por celda de la rejilla

vx, vy, vw, vh = map(float, F.VB.split())
nx, ny = int(vw / RES), int(vh / RES)
ys, xs = np.mgrid[0:ny, 0:nx] * RES
xs += vx
ys += vy

# Letras + lente como máscara (render real de las formas, con sus curvas)
with tempfile.TemporaryDirectory() as tmp:
    svg = Path(tmp) / "t.svg"
    png = Path(tmp) / "t.png"
    svg.write_text(F.doc(F.VB, f'<path d="{F.G["text"]}"/><path fill-rule="evenodd" d="{F.G["lens"]}"/>'
                         f'<circle cx="0" cy="0" r="0"/>', "m").replace("<svg ", f'<svg width="{nx}" height="{ny}" ', 1))
    subprocess.run(["rsvg-convert", "-o", str(png), str(svg)], check=True)
    text = imread(png)[..., 3] > 0.5
# El lente cuenta como disco lleno (su silueta), no como sus huecos internos
lens_r = (F.G["bottom"] - F.G["top"]) / 2
lcx = None
# centro del lente: punto medio vertical y horizontal de su silueta en la máscara
lens_cy = (F.G["top"] + F.G["bottom"]) / 2
rows = np.abs(ys[:, 0] - lens_cy) < 0.5
cols_on = np.where(text[rows].any(axis=0))[0]
# el lente es el tramo continuo más ancho en la línea central
runs = np.split(cols_on, np.where(np.diff(cols_on) > 1)[0] + 1)
widest = max(runs, key=len)
lcx = xs[0, (widest[0] + widest[-1]) // 2]
text |= (xs - lcx) ** 2 + (ys - lens_cy) ** 2 <= lens_r**2

dist_text = distance_transform_edt(~text) * RES

flame_pts = [((x - I.BX) * F.K + F.CX, (y - I.BY) * F.K + F.CY) for x, y in I.sample(I.F2, 64)]
inside = MPath(flame_pts).contains_points(np.c_[xs.ravel(), ys.ravel()]).reshape(ny, nx)
dist_edge = distance_transform_edt(inside) * RES - HALF  # al borde interior del trazo

# Las plastas viven dentro de la flama y arriba del centro del lente
above = ys < lens_cy
clear = np.where(inside & above, np.minimum(dist_edge, dist_text), -1.0)


def lowered(field, drop):
    s = int(drop / RES)
    out = np.full_like(field, -1.0)
    out[s:] = field[:-s]
    return np.minimum(field, out)


def blob(field, level, sigma):
    """Contorno suavizado a `level`; el suavizado no puede acercar la plasta a menos de GAP."""
    smooth = gaussian_filter(field, sigma / RES)
    keep = np.where(clear >= GAP, smooth, -1.0)  # garantía dura de la separación
    polys = []
    for c in find_contours(keep, level):
        if len(c) > 16:
            polys.append([(vx + x * RES, vy + y * RES) for y, x in c[::2]])
    return polys


layers = [
    (RED, blob(clear, GAP, 2.0)),
    (ORANGE, blob(lowered(clear, 19), GAP + 4, 3.5)),
    (GOLD, blob(lowered(clear, 34), GAP + 8, 3.5)),
]


def d_of(polys):
    return "".join("M" + "L".join("%.2f %.2f" % p for p in pts) + "Z" for pts in polys)


# El contorno se corta donde quedaría a menos de GAP de una letra (contando el remate redondo)
def keep(p):
    i = int(round((p[1] - vy) / RES))
    j = int(round((p[0] - vx) / RES))
    if not (0 <= i < ny and 0 <= j < nx):
        return True
    return dist_text[i, j] > GAP + HALF


# Base recta: la flama se corta con una línea horizontal a GAP por debajo de lo más bajo de las letras
Y_BASE = float(ys[text].max()) + GAP + HALF + 0.75


def clip_below(pts, y0):
    """Recorta el polígono cerrado a y ≤ y0; el tramo nuevo es la línea recta de la base."""
    out = []
    for k, cur in enumerate(pts):
        prev = pts[k - 1]
        cin, pin = cur[1] <= y0, prev[1] <= y0
        if cin != pin:
            t = (y0 - prev[1]) / (cur[1] - prev[1])
            hit = (prev[0] + (cur[0] - prev[0]) * t, y0)
            if pin:  # sale por la base: empieza la recta
                out.append(hit)
            else:   # vuelve a entrar: rellena la recta con puntos para poder cortarla si hiciera falta
                x_from = out[-1][0]
                for m in range(1, 40):
                    out.append((x_from + (hit[0] - x_from) * m / 40, y0))
                out.append(hit)
        if cin:
            out.append(cur)
    return out


def runs_of(pts, keep):
    start = next((k for k, p in enumerate(pts) if not keep(p)), None)
    if start is None:
        return "M" + "L".join("%.2f %.2f" % p for p in pts) + "Z"
    pts = pts[start:] + pts[:start]
    runs, cur = [], []
    for p in pts:
        if keep(p):
            cur.append(p)
        elif cur:
            runs.append(cur)
            cur = []
    if cur:
        runs.append(cur)
    return "".join("M" + "L".join("%.2f %.2f" % p for p in r) for r in runs if len(r) > 1)


flame_poly = clip_below(flame_pts, Y_BASE)
flame_d = runs_of(flame_poly, keep)

# Lienzo nuevo: termina en la base recta
F.FY1 = Y_BASE + HALF
x_min = min(min(p[0] for p in flame_poly), F.G["x0"]) - HALF
x_max = max(max(p[0] for p in flame_poly), F.G["xe"]) + HALF
y_min = min(p[1] for p in flame_poly) - HALF
M = 12
VB2 = f"{x_min - M:.1f} {y_min - M:.1f} {x_max - x_min + 2 * M:.1f} {F.FY1 - y_min + 2 * M:.1f}"
print("viewBox", VB2, "base", round(Y_BASE, 1))
paint = "".join(f'<path fill="{c}" d="{d_of(p)}"/>' for c, p in layers if p)

OUT = I.B.OUT
for suffix, ink, stops, bgc in (("", F.CARBON, F.FIRE_STOPS, F.CREMA), ("-oscuro", F.CREMA, F.FIRE_STOPS_DARK, F.CARBON)):
    body = (F.gradient("fire", stops) + paint
            + f'<path fill="none" stroke="url(#fire)" stroke-width="{F.SW}" stroke-linecap="round" stroke-linejoin="round" d="{flame_d}"/>'
            + f'<path fill="{ink}" d="{F.G["text"]}"/><path fill="{ink}" fill-rule="evenodd" d="{F.G["lens"]}"/>')
    (OUT / f"n-plastas{suffix}.svg").write_text(F.doc(VB2, body, "FireBooth"))
    bg = f'<rect x="-1000" y="-1000" width="3000" height="3000" fill="{bgc}"/>'
    (OUT / f"n-plastas{suffix}-fondo.svg").write_text(F.doc(VB2, bg + body, "FireBooth"))

# Verificación: separación mínima real de cada plasta a letras y contorno
for color, polys in layers:
    pts = np.array([p for poly in polys for p in poly]) if polys else np.zeros((0, 2))
    if not len(pts):
        print(color, "vacía")
        continue
    i = np.clip(((pts[:, 1] - vy) / RES).round().astype(int), 0, ny - 1)
    j = np.clip(((pts[:, 0] - vx) / RES).round().astype(int), 0, nx - 1)
    print(color, "piezas", len(polys), "sep. mín. letras %.2f contorno %.2f" % (dist_text[i, j].min(), dist_edge[i, j].min()))

# ── Artes finales: el kit usa esta versión ──
FINAL = Path(__file__).parent / "final"
for name, ink, stops in (("firebooth-isologo.svg", F.CARBON, F.FIRE_STOPS), ("firebooth-isologo-oscuro.svg", F.CREMA, F.FIRE_STOPS_DARK)):
    body = (F.gradient("fire", stops) + paint
            + f'<path fill="none" stroke="url(#fire)" stroke-width="{F.SW}" stroke-linecap="round" stroke-linejoin="round" d="{flame_d}"/>'
            + f'<path fill="{ink}" d="{F.G["text"]}"/><path fill="{ink}" fill-rule="evenodd" d="{F.G["lens"]}"/>')
    (FINAL / name).write_text(F.doc(VB2, body, "FireBooth"))
# Una tinta: sin plastas (solo funcionan a color), con el mismo corte del contorno
mono = (f'<path fill="none" stroke="{F.CARBON}" stroke-width="{F.SW}" stroke-linecap="round" stroke-linejoin="round" d="{flame_d}"/>'
        + f'<path fill="{F.CARBON}" d="{F.G["text"]}"/><path fill="{F.CARBON}" fill-rule="evenodd" d="{F.G["lens"]}"/>')
(FINAL / "firebooth-isologo-master.svg").write_text(F.doc(VB2, mono, "FireBooth"))
