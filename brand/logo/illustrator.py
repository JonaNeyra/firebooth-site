"""Archivos para Illustrator: mismo logo, con los trazos de puntos densos pasados a curvas Bézier
(pocos nodos, fáciles de editar) y exportados a SVG + PDF vectorial.

Correr después de plastas.py:  python3 brand/logo/illustrator.py → brand/logo/final/illustrator/
"""
from __future__ import annotations

import re
import subprocess
from pathlib import Path

import numpy as np

FINAL = Path(__file__).parent / "final"
OUT = FINAL / "illustrator"
TOL = 0.2      # desvío máximo, en unidades del dibujo (el logo mide ~360)
SOURCES = {
    "firebooth-isologo": FINAL / "firebooth-isologo.svg",
    "firebooth-isologo-oscuro": FINAL / "firebooth-isologo-oscuro.svg",
    "firebooth-isologo-black": FINAL / "variantes/firebooth-isologo-black.svg",
    "firebooth-isologo-white": FINAL / "variantes/firebooth-isologo-white.svg",
    "firebooth-logotipo": FINAL / "firebooth-logotipo.svg",
    "firebooth-logotipo-oscuro": FINAL / "firebooth-logotipo-oscuro.svg",
    "firebooth-lente": FINAL / "firebooth-lente.svg",
}


def unit(v):
    n = np.hypot(*v)
    return v / n if n else v


def resample(p, step=0.4):
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    t = np.linspace(0, s[-1], max(int(s[-1] / step), 8) + 1)
    return np.c_[np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])]


def bez(c, t):
    t = t[:, None]
    return (1 - t) ** 3 * c[0] + 3 * t * (1 - t) ** 2 * c[1] + 3 * t * t * (1 - t) * c[2] + t**3 * c[3]


def fit(p, t0, t1):
    """Ajuste de Schneider: una cúbica por tramo; si se desvía más de TOL, se parte en el peor punto."""
    chord = np.hypot(*(p[-1] - p[0]))
    if len(p) < 4:
        return [np.array([p[0], p[0] + t0 * chord / 3, p[-1] + t1 * chord / 3, p[-1]])]
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    length, u = s[-1], s / s[-1]
    for _ in range(12):
        b0, b1, b2, b3 = (1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u**3
        a0, a1 = b1[:, None] * t0, b2[:, None] * t1
        rest = p - (b0 + b1)[:, None] * p[0] - (b2 + b3)[:, None] * p[-1]
        m = np.array([[(a0 * a0).sum(), (a0 * a1).sum()], [(a0 * a1).sum(), (a1 * a1).sum()]])
        try:
            al, ar = np.linalg.solve(m, [(a0 * rest).sum(), (a1 * rest).sum()])
        except np.linalg.LinAlgError:
            al = ar = 0
        if not (length * 0.02 < al < length * 1.5 and length * 0.02 < ar < length * 1.5):
            al = ar = length / 3
        c = np.array([p[0], p[0] + t0 * al, p[-1] + t1 * ar, p[-1]])
        q = bez(c, u)
        err = np.hypot(*(q - p).T)
        if err.max() <= TOL:
            return [c]
        d1 = 3 * ((1 - u) ** 2)[:, None] * (c[1] - c[0]) + 6 * (u * (1 - u))[:, None] * (c[2] - c[1]) + 3 * (u * u)[:, None] * (c[3] - c[2])
        u = np.clip(u - ((q - p) * d1).sum(1) / np.maximum((d1 * d1).sum(1), 1e-9), 0, 1)
        u = np.maximum.accumulate(u)
    k = int(np.clip(err.argmax(), 2, len(p) - 3)) if len(p) > 5 else len(p) // 2
    w = 4
    tan = unit(p[max(k - w, 0)] - p[min(k + w, len(p) - 1)])
    return fit(p[: k + 1], t0, tan) + fit(p[k:], -tan, t1)


def corners(p, closed, w=4, deg=40):
    """Índices donde la dirección cambia de golpe: puntas reales que no se deben redondear."""
    n = len(p)
    ang = np.zeros(n)
    for k in range(n):
        if not closed and (k < w or k >= n - w):
            continue
        a, b = unit(p[k] - p[(k - w) % n]), unit(p[(k + w) % n] - p[k])
        ang[k] = np.degrees(np.arccos(np.clip(a @ b, -1, 1)))
    near = lambda k: [(k + d) % n if closed else min(max(k + d, 0), n - 1) for d in range(-w, w + 1)]
    return [k for k in range(n) if ang[k] > deg and ang[k] == ang[near(k)].max()]


def smooth_path(pts, closed):
    p = np.array(pts)
    if closed and np.hypot(*(p[0] - p[-1])) > 1e-6:
        p = np.vstack([p, p[0]])
    p = resample(p)
    if closed:
        ring = p[:-1]
        cs = corners(ring, True) or [0]
        sharp = bool(corners(ring, True))
        ring = np.roll(ring, -cs[0], axis=0)
        cuts = [c - cs[0] for c in cs] + [len(ring)]
        p = np.vstack([ring, ring[0]])
    else:
        cuts, sharp = [0] + corners(p, False) + [len(p) - 1], True
    segs = []
    for a, b in zip(cuts, cuts[1:]):
        q = p[a : b + 1]
        if len(q) < 2:
            continue
        w = min(3, len(q) - 1)
        t0, t1 = unit(q[w] - q[0]), unit(q[-1 - w] - q[-1])
        if not sharp:  # cerrado sin puntas: misma tangente al empezar y terminar
            t0 = unit(q[w] - q[-1 - w])
            t1 = -t0
        segs += fit(q, t0, t1)
    d = "M%.2f %.2f" % tuple(segs[0][0])
    d += "".join("C%.2f %.2f %.2f %.2f %.2f %.2f" % tuple(c[1:].ravel()) for c in segs)
    return d + ("Z" if closed else ""), len(segs)


def convert(d):
    """Solo toca los trazos hechos de puntos (M…L…); las letras y el lente ya son curvas."""
    if re.search(r"[^MLZ\d\s.,-]", d) or d.count("L") < 200:
        return d
    out = []
    for sub in re.findall(r"M[^M]+", d):
        nums = list(map(float, re.findall(r"-?\d+\.?\d*", sub)))
        out.append(smooth_path(list(zip(nums[::2], nums[1::2])), sub.rstrip().endswith("Z"))[0])
    return "".join(out)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for name, src in SOURCES.items():
        svg = re.sub(r' d="([^"]+)"', lambda m: f' d="{convert(m.group(1))}"', src.read_text())
        (OUT / f"{name}.svg").write_text(svg)
        subprocess.run(["rsvg-convert", "-f", "pdf", "-o", OUT / f"{name}.pdf", OUT / f"{name}.svg"], check=True)
        print(name, "nodos por trazo:", [len(re.findall("[MLCQ]", d)) for d in re.findall(r' d="([^"]+)"', svg)])
