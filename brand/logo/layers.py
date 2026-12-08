"""Opciones: tres manchas dentro de la flama, arriba de las letras, como las capas que
percibimos en el fuego (brasa roja afuera, naranja en medio, núcleo dorado).

Las capas salen de la forma interior de la flama: se mide la distancia de cada punto
al contorno y se toman curvas de nivel, así ninguna mancha cruza la línea.

python3 brand/logo/layers.py   → brand/logo/concepts/l*.svg
"""
from __future__ import annotations

import contextlib
import io

import numpy as np
from matplotlib.path import Path as MPath
from scipy.ndimage import distance_transform_edt, gaussian_filter
from skimage.measure import find_contours

with contextlib.redirect_stdout(io.StringIO()):
    import final as F
    import insignia as I

RED, ORANGE, GOLD = "#E8322B", "#FF6A2B", "#FFB347"
RES = 0.25          # unidades de flama por píxel de la rejilla
YB = 121            # las manchas terminan aquí (las letras empiezan en ~128)
HALF = F.SW / 2 / F.K  # medio grueso del contorno, en unidades de flama

# Interior de la flama por encima de las letras, en una rejilla
n = int(256 / RES)
ys, xs = np.mgrid[0:n, 0:n] * RES
inside = MPath(I.sample(I.F2, 64)).contains_points(np.c_[xs.ravel(), ys.ravel()]).reshape(n, n)
region = inside & (ys < YB)
dist = distance_transform_edt(region) * RES  # distancia al borde más cercano (contorno o línea de corte)


def contours(field, level):
    out = []
    for c in find_contours(field, level):
        if len(c) < 12:
            continue
        pts = [(x * RES, y * RES) for y, x in c[::2]]
        out.append(pts)
    return out


def to_out(p):
    return ((p[0] - I.BX) * F.K + F.CX, (p[1] - I.BY) * F.K + F.CY)


def path(polys):
    return "".join("M" + "L".join("%.2f %.2f" % to_out(p) for p in pts) + "Z" for pts in polys)


# Para capas que se apoyan en la línea de corte: la distancia ignora esa línea y luego se recorta
dist_open = distance_transform_edt(inside & (ys < YB + 80)) * RES


def rising(d, drop, base=dist_open):
    """Capa que pierde la parte alta: interior a distancia d que además sigue dentro al bajarla `drop`.
    Se apoya plana sobre YB, justo encima de las letras."""
    shift = int(drop / RES)
    lowered = np.zeros_like(base)
    if shift:
        lowered[shift:] = base[:-shift]
    else:
        lowered = base
    field = np.minimum(base, lowered) - d
    return np.where(ys < YB, field, -1.0)


OPTIONS = {
    # 1 · Capas paralelas: tres flamas una dentro de otra, siguiendo el contorno
    "l1-capas": [(RED, contours(dist, HALF + 2.5)), (ORANGE, contours(dist, HALF + 6.5)), (GOLD, contours(dist, HALF + 10.5))],
    # 2 · Núcleo abajo: capas apoyadas sobre las letras, cada una más baja (puntas rojas, base dorada)
    "l2-nucleo": [(RED, contours(rising(HALF + 2.5, 0), 0)),
                  (ORANGE, contours(rising(HALF + 5, 12), 0)),
                  (GOLD, contours(rising(HALF + 7.5, 22), 0))],
    # 3 · Plastas suaves: las capas del núcleo, redondeadas como manchas de pintura
    "l3-plastas": [(RED, contours(np.where(ys < YB, gaussian_filter(rising(HALF + 2.5, 0), 6), -1), 0)),
                   (ORANGE, contours(np.where(ys < YB, gaussian_filter(rising(HALF + 5, 12), 10), -1), 0)),
                   (GOLD, contours(np.where(ys < YB, gaussian_filter(rising(HALF + 7.5, 22), 10), -1), 0))],
}

for name, layers in OPTIONS.items():
    paint = "".join(f'<path fill="{c}" d="{path(p)}"/>' for c, p in layers if p)
    for suffix, ink, stops in (("", F.CARBON, F.FIRE_STOPS), ("-oscuro", F.CREMA, F.FIRE_STOPS_DARK)):
        bg = f'<rect x="-1000" y="-1000" width="3000" height="3000" fill="{F.CARBON if suffix else F.CREMA}"/>'
        body = bg + F.gradient("fire", stops) + paint + F.isologo(ink, "url(#fire)")
        (I.B.OUT / f"{name}{suffix}.svg").write_text(F.doc(F.VB, body, "FireBooth"))
    print(name, [len(p) for _, p in layers])
