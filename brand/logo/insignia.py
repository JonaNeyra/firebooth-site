"""Ronda 4 · Insignia: flama nueva (más brazos, solo contorno) y un lente de cámara detallado
que ocupa el lugar de las dos o: se lee "FireB◉th".

python3 brand/logo/insignia.py   → brand/logo/concepts/j*.svg
"""
from __future__ import annotations

import contextlib
import io
import math

with contextlib.redirect_stdout(io.StringIO()):
    import build as B  # reutiliza tipografía a trazos, utilidades y la carpeta de salida

INK = B.INK
BX, BY, BR = 128, 158, 64  # base redonda de las flamas nuevas
KK = 0.5523
BOWL = [  # semicírculo inferior, de derecha a izquierda
    ((BX + BR, BY + BR * KK), (BX + BR * KK, BY + BR), (BX, BY + BR)),
    ((BX - BR * KK, BY + BR), (BX - BR, BY + BR * KK), (BX - BR, BY)),
]

# F1 · Cuatro brazos: lengua izquierda, la mayor al centro, una media y un latigazo a la derecha
F1 = [
    ((64, 158),),
    ((56, 130), (50, 104), (62, 78)),
    ((72, 96), (84, 112), (92, 112)),
    ((100, 112), (96, 60), (124, 14)),
    ((130, 48), (144, 92), (154, 96)),
    ((164, 100), (170, 76), (180, 58)),
    ((180, 80), (182, 104), (190, 106)),
    ((196, 108), (204, 100), (210, 92)),
    ((200, 112), (192, 130), (192, 158)),
] + BOWL

# F2 · Al viento: tres brazos que barren hacia la derecha, como fuego en movimiento
F2 = [
    ((64, 158),),
    ((56, 118), (70, 80), (100, 56)),
    ((92, 76), (100, 104), (112, 104)),
    ((124, 104), (128, 40), (176, 12)),
    ((152, 36), (146, 86), (158, 86)),
    ((170, 86), (186, 64), (210, 58)),
    ((196, 82), (192, 118), (192, 158)),
] + BOWL


def sample(shape, n=56):
    pts = [shape[0][0]]
    for c1, c2, p3 in shape[1:]:
        p0 = pts[-1]
        for i in range(1, n + 1):
            t = i / n
            u = 1 - t
            pts.append(tuple(u**3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t**3 * d
                             for a, b, c, d in zip(p0, c1, c2, p3)))
    return pts[:-1]


def outline(shape, cx, cy, k, keep):
    """Contorno abierto donde keep() es falso. Devuelve polilíneas para trazo."""
    pts = [((x - BX) * k + cx, (y - BY) * k + cy) for x, y in sample(shape)]
    start = next(i for i, p in enumerate(pts) if not keep(p))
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
    return "".join("M" + "L".join("%.2f %.2f" % p for p in run) for run in runs if len(run) > 1)


# ── El lente: barril, anillo fino, diafragma de 6 hojas, vidrio con reflejo ──

def ring(cx, cy, r0, r1):
    return B.circle_d(round(cx, 2), round(cy, 2), round(r0, 2)) + B.circle_d(round(cx, 2), round(cy, 2), round(r1, 2))


def line_circle(p, d, r):
    """Mayor t > 0 con |p + t·d| = r (círculo centrado en el origen)."""
    b = p[0] * d[0] + p[1] * d[1]
    c = p[0] ** 2 + p[1] ** 2 - r * r
    return -b + math.sqrt(b * b - c)


def intersect(p, u, q, w):
    det = u[0] * w[1] - u[1] * w[0]
    t = ((q[0] - p[0]) * w[1] - (q[1] - p[1]) * w[0]) / det
    return (p[0] + u[0] * t, p[1] + u[1] * t)


def norm(v):
    m = math.hypot(*v)
    return (v[0] / m, v[1] / m)


def iris(cx, cy, ra, rh, gap, blades=6, rot=-12):
    """Hojas del diafragma: cada hoja es un triángulo curvo entre dos rectas y el arco exterior."""
    V = [(rh * math.cos(math.radians(rot + 360 * i / blades)), rh * math.sin(math.radians(rot + 360 * i / blades)))
         for i in range(blades)]
    out = []
    for i in range(blades):
        v_prev, v, v_next = V[i - 1], V[i], V[(i + 1) % blades]
        u = norm((v_next[0] - v[0], v_next[1] - v[1]))  # sigue el lado del hexágono hacia afuera
        w = norm((v[0] - v_prev[0], v[1] - v_prev[1]))  # prolonga el lado anterior
        # Desplaza cada recta media separación hacia dentro de la hoja
        n1 = (-u[1], u[0])
        q_i = (v[0] + w[0], v[1] + w[1])
        if (q_i[0] - v[0]) * n1[0] + (q_i[1] - v[1]) * n1[1] < 0:
            n1 = (-n1[0], -n1[1])
        n2 = (-w[1], w[0])
        probe = (v[0] + u[0], v[1] + u[1])
        if (probe[0] - v[0]) * n2[0] + (probe[1] - v[1]) * n2[1] < 0:
            n2 = (-n2[0], -n2[1])
        p1 = (v[0] + n1[0] * gap / 2, v[1] + n1[1] * gap / 2)
        p2 = (v[0] + n2[0] * gap / 2, v[1] + n2[1] * gap / 2)
        apex = intersect(p1, u, p2, w)
        t1 = line_circle(p1, u, ra)
        a1 = (p1[0] + u[0] * t1, p1[1] + u[1] * t1)
        t2 = line_circle(p2, w, ra)
        a2 = (p2[0] + w[0] * t2, p2[1] + w[1] * t2)
        ang1, ang2 = math.atan2(a1[1], a1[0]), math.atan2(a2[1], a2[0])
        # arco corto de a1 a a2
        da = (ang2 - ang1 + math.pi) % (2 * math.pi) - math.pi
        arc = [(ra * math.cos(ang1 + da * j / 16), ra * math.sin(ang1 + da * j / 16)) for j in range(17)]
        poly = [apex] + arc
        out.append("M" + "L".join("%.2f %.2f" % (x + cx, y + cy) for x, y in poly) + "Z")
    return "".join(out)


def lens(cx, cy, r):
    d = ring(cx, cy, r, r * 0.86)            # barril
    d += ring(cx, cy, r * 0.80, r * 0.765)   # anillo fino de enfoque
    d += iris(cx, cy, r * 0.70, r * 0.30, r * 0.045)
    d += B.circle_d(round(cx, 2), round(cy, 2), round(r * 0.17, 2))  # vidrio
    d += B.circle_d(round(cx - r * 0.06, 2), round(cy - r * 0.06, 2), round(r * 0.05, 2))  # reflejo
    return d


def insignia(name, shape, title, lens_scale=0.84):
    W, H = 400, 360
    k, cx, cy = 1.55, 200, 240
    sw = 6
    text_w = 330
    # mide "FireB" + lente + "th" a em = 1 para escalar a lo ancho
    d_unit = lens_scale
    pad = 0.08
    w1 = B.text_width("FireB", 1)
    w2 = B.text_width("th", 1)
    em = text_w / (w1 + d_unit + 2 * pad + w2)
    base = cy + 0.36 * em
    x0 = (W - text_w) / 2
    dA, xa, _ = B.word("FireB", x0, base, em, tracking=-0.005)
    D = d_unit * em
    lcx = xa + pad * em + D / 2
    lcy = base - 0.36 * em
    lens_d = lens(lcx, lcy, D / 2)
    dB, _, _ = B.word("th", xa + D + 2 * pad * em, base, em, tracking=-0.005)
    band = (lcy - D / 2 - 7, lcy + D / 2 + 7)
    body = (B.stroke(outline(shape, cx, cy, k, lambda p: not (band[0] < p[1] < band[1])), sw)
            + B.fill(dA + dB) + B.fill(lens_d, True))
    B.write(name, B.svg(W, H, body, title))
    # el lente solo, para revisarlo de cerca y como símbolo reducido
    return lens_d


insignia("j1-iso.svg", F1, "FireBooth, insignia, flama de cuatro brazos")
insignia("j2-iso.svg", F2, "FireBooth, insignia, flama al viento")
B.write("j-lens.svg", B.svg(256, 256, B.fill(lens(128, 128, 112), True), "FireBooth, lente"))
print("ok")
