"""Conceptos de logotipo FireBooth: genera los SVG de símbolo y lockup.

python3 brand/logo/build.py   → escribe brand/logo/concepts/*.svg

Las letras salen de Instrument Serif Italic (SIL OFL, permite uso en logotipos)
convertidas a trazos: no hay <text> vivo en los archivos.
"""
from __future__ import annotations

import math
import os
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

HERE = Path(__file__).parent
OUT = HERE / "concepts"
OUT.mkdir(exist_ok=True)
FONT = Path(os.path.expanduser(
    "~/.claude/plugins/cache/ui-ux-pro-max-skill/ui-ux-pro-max/2.15.0/.claude/skills/ui-styling/canvas-fonts/InstrumentSerif-Italic.ttf"
))

INK = "#111111"

# ── La flama: lengua principal inclinada a la derecha, una lengua menor a la izquierda,
#    base redonda (semicírculo de radio 64). Solo cúbicas, para poder muestrearla.
K = 0.5523
CX, CY, R = 130, 158, 64
FLAME = [  # (p0 implícito) → c1, c2, p3
    ((142, 22),),
    ((152, 66), (194, 98), (194, 158)),
    ((194, CY + R * K), (CX + R * K, CY + R), (CX, CY + R)),
    ((CX - R * K, CY + R), (66, CY + R * K), (66, 158)),
    ((66, 124), (80, 100), (100, 82)),
    ((100, 94), (106, 100), (116, 101)),
    ((112, 72), (122, 48), (142, 22)),
]


def flame_d(tf=lambda p: p) -> str:
    f = lambda p: "%.2f %.2f" % tf(p)
    out = ["M" + f(FLAME[0][0])]
    for c1, c2, p in FLAME[1:]:
        out.append("C%s %s %s" % (f(c1), f(c2), f(p)))
    return "".join(out) + "Z"


def flame_points(n=48):
    pts = [FLAME[0][0]]
    for c1, c2, p3 in FLAME[1:]:
        p0 = pts[-1]
        for i in range(1, n + 1):
            t = i / n
            u = 1 - t
            pts.append(tuple(u**3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t**3 * d
                             for a, b, c, d in zip(p0, c1, c2, p3)))
    return pts[:-1]


def clip_band(poly, y0, y1):
    """Sutherland–Hodgman contra la franja y0 ≤ y ≤ y1."""
    def clip(pts, inside, cross):
        out = []
        for i, cur in enumerate(pts):
            prev = pts[i - 1]
            if inside(cur):
                if not inside(prev):
                    out.append(cross(prev, cur))
                out.append(cur)
            elif inside(prev):
                out.append(cross(prev, cur))
        return out

    def at(y):
        return lambda a, b: (a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y)

    poly = clip(poly, lambda p: p[1] >= y0, at(y0))
    return clip(poly, lambda p: p[1] <= y1, at(y1)) if poly else []


def poly_d(pts) -> str:
    return "M" + "L".join("%.2f %.2f" % p for p in pts) + "Z"


def circle_d(cx, cy, r) -> str:
    return f"M{cx - r} {cy}a{r} {r} 0 1 0 {2 * r} 0a{r} {r} 0 1 0 {-2 * r} 0Z"


# ── Tipografía a trazos ──
font = TTFont(FONT)
gs = font.getGlyphSet()
cmap = font.getBestCmap()
hmtx = font["hmtx"]


def glyph_bounds(name):
    bp = BoundsPen(gs)
    gs[name].draw(bp)
    return bp.bounds


def word(text, x, base, size, tracking=0.0, swap=None, kern=None):
    """Devuelve (d, x_final, posiciones) del texto convertido a trazos. size = alto de em en px."""
    s = size / font["head"].unitsPerEm
    swap = swap or {}
    kern = kern or {}
    ds, pos = [], []
    for i, ch in enumerate(text):
        name = swap.get(i, cmap[ord(ch)])
        pen = SVGPathPen(gs, ntos=lambda v: "%.2f" % v)
        gs[name].draw(TransformPen(pen, (s, 0, 0, -s, x, base)))
        ds.append(pen.getCommands())
        pos.append((name, x, s))
        x += hmtx[name][0] * s + tracking * size + kern.get(i, 0) * size
    return "".join(ds), x, pos


def svg(w, h, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" role="img">'
            f"<title>{title}</title>{body}</svg>\n")


def write(name, content):
    (OUT / name).write_text(content)


# ── A · Flama con lente: la base de la flama es un lente (anillo + núcleo) ──
LENS = circle_d(CX, 162, 30) + circle_d(CX, 162, 13)
a_symbol = f'<path fill="{INK}" fill-rule="evenodd" d="{flame_d()}{LENS}"/>'
write("a-symbol.svg", svg(256, 256, a_symbol, "FireBooth A, símbolo"))

# ── B · Tira en llamas: la flama cortada en tres cuadros, como la tira de 3 fotos ──
GAP = 9
CUTS = [(0, 128 - GAP / 2), (128 + GAP / 2, 176 - GAP / 2), (176 + GAP / 2, 256)]
pts = flame_points()
b_symbol = f'<path fill="{INK}" d="{"".join(poly_d(clip_band(pts, a, b)) for a, b in CUTS)}"/>'
write("b-symbol.svg", svg(256, 256, b_symbol, "FireBooth B, símbolo"))

# ── Lockups A y B: símbolo + "FireBooth" en Instrument Serif Italic ──
EM = 150  # alto de em en px; altura de mayúscula = 0.72 · EM = 108
BASE = 128 + 0.72 * EM / 2
for key, body in (("a", a_symbol), ("b", b_symbol)):
    d, x_end, _ = word("FireBooth", 236, BASE, EM, tracking=-0.005)
    lock = f'<g transform="translate(-40 0)">{body}</g><path fill="{INK}" d="{d}"/>'
    write(f"{key}-lockup.svg", svg(x_end - 40 + 14, 256, lock, f"FireBooth {key.upper()}, logotipo"))

# ── C · La i encendida: wordmark donde el punto de la i es una flama ──
i_b = glyph_bounds("i")
dl_b = glyph_bounds("dotlessi")


def flame_at(cx, bottom, height):
    """La flama escalada a `height`, centrada en cx (centro de la base redonda), apoyada en `bottom`."""
    k = height / (CY + R - 22)
    return flame_d(lambda p: ((p[0] - CX) * k + cx, (p[1] - (CY + R)) * k + bottom))


EM_C = 200
base_c = 128 + 0.72 * EM_C / 2 + 8
d_c, x_end_c, pos = word("FireBooth", 12, base_c, EM_C, tracking=-0.005, swap={1: "dotlessi"})
_, ix, s = pos[1]
dot_cx = ix + (i_b[0] + i_b[2]) / 2 * s + 6  # el punto de la itálica cae a la derecha del fuste
dot_bottom = base_c - (dl_b[3] + 40) * s
flame_c = flame_at(dot_cx, dot_bottom, 50)
c_lockup = f'<path fill="{INK}" d="{d_c}{flame_c}"/>'
write("c-lockup.svg", svg(x_end_c + 12, 256, c_lockup, "FireBooth C, logotipo"))

# Símbolo de C: "Fi" con la flama, para avatar y favicon
d_fi, x_fi, pos_fi = word("Fi", 0, 0, 1, swap={1: "dotlessi"})
EM_S = 250
d_fi, x_fi, pos_fi = word("Fi", 0, 212, EM_S, swap={1: "dotlessi"})
_, ix, s = pos_fi[1]
fcx = ix + (i_b[0] + i_b[2]) / 2 * s + 7
fbot = 212 - (dl_b[3] + 40) * s
shift = (256 - x_fi) / 2
c_symbol = f'<g transform="translate({shift:.1f} 0)"><path fill="{INK}" d="{d_fi}{flame_at(fcx, fbot, 60)}"/></g>'
write("c-symbol.svg", svg(256, 256, c_symbol, "FireBooth C, símbolo"))

# ══ Ronda 2: la flama con lente integrada en las letras ══
# El lente ahora es concéntrico con la base redonda: un anillo parejo, del grueso del trazo de la letra.
HOLE, CORE = 42, 17


def flame_lens(cx, cy, k):
    """Flama con lente: base redonda centrada en (cx, cy), escala k respecto al dibujo de 256."""
    tf = lambda p: ((p[0] - CX) * k + cx, (p[1] - CY) * k + cy)
    return flame_d(tf) + circle_d(round(cx, 2), round(cy, 2), round(HOLE * k, 2)) + circle_d(round(cx, 2), round(cy, 2), round(CORE * k, 2))


a2_symbol = f'<path fill="{INK}" fill-rule="evenodd" d="{flame_lens(CX, CY, 1)}"/>'
write("a2-symbol.svg", svg(256, 256, a2_symbol, "FireBooth, símbolo"))

o_b = glyph_bounds("o")
EM2 = 200
BASE2 = 128 + 0.72 * EM2 / 2 + 6


def lens_o_lockup(index, name):
    """Cambia la o en `index` de FireBooth por la flama con lente, del mismo alto que la o."""
    s = EM2 / 1000
    text = "FireBooth"
    d1, x, _ = word(text[:index], 16, BASE2, EM2, tracking=-0.005)
    o_h = (o_b[3] - o_b[1]) * s
    k = o_h * 1.03 / (2 * R)  # la base redonda iguala el alto de la o (+3 % de overshoot)
    x += 18  # aire extra: la flama pesa más que la o
    cx = x + (o_b[0] + o_b[2]) / 2 * s + 2
    cy = BASE2 - (o_b[1] + o_b[3]) / 2 * s
    mark = flame_lens(cx, cy, k)
    x += hmtx["o"][0] * s + 16
    d2, x_end, _ = word(text[index + 1:], x, BASE2, EM2, tracking=-0.005)
    body = f'<path fill="{INK}" fill-rule="evenodd" d="{d1}{d2}{mark}"/>'
    write(name, svg(x_end + 16, 256, body, "FireBooth, logotipo"))


lens_o_lockup(5, "d1-lockup.svg")  # FireB·o·oth
lens_o_lockup(6, "d3-lockup.svg")  # FireBo·o·th

# D2: el punto de la i es la flama con lente, grande, como sello
d_c2, x_end2, pos2 = word("FireBooth", 16, BASE2, EM2, tracking=-0.005, swap={1: "dotlessi"}, kern={0: 0.03, 1: 0.03})
_, ix, s = pos2[1]
k2 = 0.36
cx2 = ix + (i_b[0] + i_b[2]) / 2 * s + 14
cy2 = BASE2 - (dl_b[3] + 30) * s - R * k2
body = f'<path fill="{INK}" fill-rule="evenodd" d="{d_c2}{flame_lens(cx2, cy2, k2)}"/>'
write("d2-lockup.svg", svg(x_end2 + 16, 256, body, "FireBooth, logotipo"))

# ══ Ronda 3: isologos — flama solo en contorno, con el texto adentro o cruzándola ══


def text_width(text, em, tracking=-0.005):
    return word(text, 0, 0, em, tracking=tracking)[1]


def lens_word(text, x, base, em, lens_at=None, tracking=-0.005):
    """Texto a trazos; la o en `lens_at` se vuelve un lente (anillo + punto). Devuelve (d_texto, d_lente, x_final)."""
    s = em / 1000
    if lens_at is None:
        d, x_end, _ = word(text, x, base, em, tracking=tracking)
        return d, "", x_end
    d1, x, _ = word(text[:lens_at], x, base, em, tracking=tracking)
    o_h = (o_b[3] - o_b[1]) * s
    cx = x + (o_b[0] + o_b[2]) / 2 * s
    cy = base - (o_b[1] + o_b[3]) / 2 * s
    r_out = o_h / 2 * 1.02
    t = 0.085 * em  # grueso del anillo ≈ trazo grueso de la itálica
    ring = circle_d(round(cx, 2), round(cy, 2), round(r_out, 2)) + circle_d(round(cx, 2), round(cy, 2), round(r_out - t, 2))
    ring += circle_d(round(cx, 2), round(cy, 2), round(r_out * 0.3, 2))
    x += hmtx["o"][0] * s + tracking * em
    d2, x_end, _ = word(text[lens_at + 1:], x, base, em, tracking=tracking)
    return d1 + d2, ring, x_end


def flame_outline(cx, cy, k, keep=lambda p: True, closed=True):
    """Contorno de la flama como polilíneas; los tramos donde keep() es falso se omiten."""
    pts = [((p[0] - CX) * k + cx, (p[1] - CY) * k + cy) for p in flame_points(64)]
    if closed and all(keep(p) for p in pts):
        return poly_d(pts)
    # Empieza a recorrer desde un punto que se omite, para que ningún tramo quede partido en dos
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


def stroke(d, w):
    return f'<path fill="none" stroke="{INK}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" d="{d}"/>'


def fill(d, evenodd=False):
    rule = ' fill-rule="evenodd"' if evenodd else ""
    return f'<path fill="{INK}"{rule} d="{d}"/>'


# I1 · Flama-contenedor: "Fire / Booth" apilado dentro de la base redonda; la o de Booth es el lente
W1, H1 = 300, 300
k1, cx1, cy1 = 1.3, 150, 190
SW1 = 7
em1 = 126 / text_width("Booth", 1)
b1 = cy1 - 0.2 * em1
b2 = cy1 - 0.04 * em1 + 0.72 * em1
dF, _, _ = lens_word("Fire", cx1 - text_width("Fire", em1) / 2 - 4, b1, em1)
dB, ringB, _ = lens_word("Booth", cx1 - text_width("Booth", em1) / 2 - 2, b2, em1, lens_at=1)
i1 = stroke(flame_outline(cx1, cy1, k1), SW1) + fill(dF + dB) + fill(ringB, True)
write("i1-iso.svg", svg(W1, H1, i1, "FireBooth, isologo 1"))

# I2 · Insignia: "FireBooth" en una línea cruza la flama; el contorno se interrumpe alrededor del texto
W2, H2 = 380, 300
k2, cx2, cy2 = 1.25, 190, 180
SW2 = 6
em2 = 300 / text_width("FireBooth", 1)
band = (cy2 - 0.36 * em2 - 12, cy2 + 0.36 * em2 + 14)
d2, ring2, xe2 = lens_word("FireBooth", (W2 - 300) / 2, cy2 + 0.36 * em2, em2, lens_at=5)
i2 = stroke(flame_outline(cx2, cy2, k2, keep=lambda p: not (band[0] < p[1] < band[1])), SW2) + fill(d2) + fill(ring2, True)
write("i2-iso.svg", svg(W2, H2, i2, "FireBooth, isologo 2"))

# I3 · La flama nace del nombre: contorno abierto abajo, apoyado en "FireBooth"; el lente vive en la flama
W3, H3 = 380, 300
em3 = 300 / text_width("FireBooth", 1)
base3 = 278
top3 = base3 - 0.72 * em3
k3, cx3 = 1.15, 190
cy3 = top3 - 26
SW3 = 6
d3, _, _ = lens_word("FireBooth", (W3 - 300) / 2, base3, em3)
cut = top3 - 14
ly3 = round(cy3 - 22, 2)
lens3 = circle_d(cx3, ly3, round(28 * k3, 2)) + circle_d(cx3, ly3, round(28 * k3 - SW3, 2))
lens3 += circle_d(cx3, ly3, round(10 * k3, 2))
i3 = stroke(flame_outline(cx3, cy3, k3, keep=lambda p: p[1] < cut), SW3) + fill(d3) + fill(lens3, True)
write("i3-iso.svg", svg(W3, H3, i3, "FireBooth, isologo 3"))

print("ok:", sorted(p.name for p in OUT.glob("*.svg")))
