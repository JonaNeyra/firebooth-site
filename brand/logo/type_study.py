"""Ronda 5 · Estudio tipográfico de la insignia "Al viento": FireB◉th en letra recta,
más cuadrada y con detalle gótico.

python3 brand/logo/type_study.py   → brand/logo/concepts/k*.svg
Fuentes (SIL OFL, permiten uso en logotipos) en brand/logo/fonts.
"""
from __future__ import annotations

import contextlib
import io
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

with contextlib.redirect_stdout(io.StringIO()):
    import build as B
    import insignia as I

FONTS = Path(__file__).parent / "fonts"


class Face:
    def __init__(self, file, axes=None, tracking=0.0):
        f = TTFont(FONTS / file)
        if axes:
            f = instantiateVariableFont(f, axes)
        self.f = f
        self.gs = f.getGlyphSet()
        self.cmap = f.getBestCmap()
        self.hmtx = f["hmtx"]
        self.upm = f["head"].unitsPerEm
        self.cap = f["OS/2"].sCapHeight / self.upm
        self.tracking = tracking

    def word(self, text, x, base, size):
        s = size / self.upm
        out = []
        for ch in text:
            name = self.cmap[ord(ch)]
            pen = SVGPathPen(self.gs, ntos=lambda v: "%.2f" % v)
            self.gs[name].draw(TransformPen(pen, (s, 0, 0, -s, x, base)))
            out.append(pen.getCommands())
            x += self.hmtx[name][0] * s + self.tracking * size
        return "".join(out), x

    def width(self, text, size=1.0):
        return self.word(text, 0, 0, size)[1] - self.tracking * size


def insignia(name, face, title, lens_k=1.22, pad=0.10, text_w=330):
    W, H = 400, 360
    k, cx, cy = 1.55, 200, 240
    sw = 6
    w1, w2 = face.width("FireB"), face.width("th")
    em = text_w / (w1 + w2 + face.cap * lens_k + 2 * pad)
    cap = face.cap * em
    base = cy + cap / 2
    x0 = (W - text_w) / 2
    dA, xa = face.word("FireB", x0, base, em)
    D = cap * lens_k  # el lente rebasa un poco la altura de mayúscula, como una O grande
    lcx = xa + pad * em + D / 2
    lens_d = I.lens(lcx, base - cap / 2, D / 2)
    dB, _ = face.word("th", xa + D + 2 * pad * em, base, em)
    band = (base - cap / 2 - D / 2 - 7, base - cap / 2 + D / 2 + 7)
    body = (B.stroke(I.outline(I.F2, cx, cy, k, lambda p: not (band[0] < p[1] < band[1])), sw)
            + B.fill(dA + dB) + B.fill(lens_d, True))
    B.write(name, B.svg(W, H, body, title))


insignia("k1-texturina.svg", Face("Texturina.ttf", {"wght": 560, "opsz": 72}, 0.01), "FireBooth, Texturina")
insignia("k2-grenze.svg", Face("GrenzeGotisch.ttf", {"wght": 520}, 0.01), "FireBooth, Grenze Gotisch")
insignia("k3-pirata.svg", Face("PirataOne.ttf", None, 0.01), "FireBooth, Pirata One")
print("ok")

# Ronda 6 · Grenze Gotisch con el lente más grande y las letras más cerca del lente
for i, (lk, pd) in enumerate([(1.42, 0.035), (1.52, 0.03)], 1):
    insignia(f"m{i}-grenze.svg", Face("GrenzeGotisch.ttf", {"wght": 520}, 0.01), "FireBooth, Grenze Gotisch", lens_k=lk, pad=pd)
