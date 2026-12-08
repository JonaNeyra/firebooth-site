"""FireBooth · artes finales del isologo elegido (insignia "Al viento", Grenze Gotisch,
lente grande en lugar de las dos o: FireB◉th).

python3 brand/logo/final.py   → brand/logo/final/*.svg
"""
from __future__ import annotations

import contextlib
import io
import math
from pathlib import Path

with contextlib.redirect_stdout(io.StringIO()):
    import build as B
    import insignia as I
    import type_study as T

OUT = Path(__file__).parent / "final"
OUT.mkdir(exist_ok=True)

# ── Paleta (sale del sitio: carbón ink-950, crema, y las brasas de .fire-ink) ──
CARBON = "#141A1C"
CREMA = "#F6EFE8"
FUEGO = "#FF6A2B"
FIRE_STOPS = [(0, "#E8322B"), (0.55, "#FF6A2B"), (1, "#FFB347")]  # puntas rojas → base dorada

FACE = T.Face("GrenzeGotisch.ttf", {"wght": 520}, 0.01)
LENS_K, PAD, TEXT_W = 1.52, 0.03, 330
W, H = 400, 360
K, CX, CY = 1.55, 200, 240
SW = 6


def geometry():
    w1, w2 = FACE.width("FireB"), FACE.width("th")
    em = TEXT_W / (w1 + w2 + FACE.cap * LENS_K + 2 * PAD)
    cap = FACE.cap * em
    base = CY + cap / 2
    x0 = (W - TEXT_W) / 2
    dA, xa = FACE.word("FireB", x0, base, em)
    D = cap * LENS_K
    lcx, lcy = xa + PAD * em + D / 2, base - cap / 2
    dB, xe = FACE.word("th", xa + D + 2 * PAD * em, base, em)
    band = (lcy - D / 2 - 7, lcy + D / 2 + 7)
    flame = I.outline(I.F2, CX, CY, K, lambda p: not (band[0] < p[1] < band[1]))
    return dict(text=dA + dB, lens=I.lens(lcx, lcy, D / 2), flame=flame, x0=x0, xe=xe, top=lcy - D / 2, bottom=lcy + D / 2)


G = geometry()

# Recorte real del dibujo (contorno de la flama incluido) para que el lienzo no tenga aire de sobra
pts = [((x - I.BX) * K + CX, (y - I.BY) * K + CY) for x, y in I.sample(I.F2)]
FX0 = min(min(p[0] for p in pts), G["x0"]) - SW
FX1 = max(max(p[0] for p in pts), G["xe"]) + SW
FY0 = min(p[1] for p in pts) - SW
FY1 = max(p[1] for p in pts) + SW
M = 12  # margen
VB = f"{FX0 - M:.1f} {FY0 - M:.1f} {FX1 - FX0 + 2 * M:.1f} {FY1 - FY0 + 2 * M:.1f}"


FIRE_STOPS_DARK = [(0, "#FF5A36"), (0.5, "#FF7A2E"), (1, "#FFC15E")]  # más luminoso sobre carbón


def gradient(gid, stops_list=FIRE_STOPS):
    stops = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops_list)
    return (f'<defs><linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="0" y1="{FY0:.1f}" x2="0" y2="{FY1:.1f}">'
            f"{stops}</linearGradient></defs>")


def doc(viewbox, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewbox}" role="img">'
            f"<title>{title}</title>{body}</svg>\n")


def isologo(ink, flame_paint, defs=""):
    return (defs
            + f'<path fill="none" stroke="{flame_paint}" stroke-width="{SW}" stroke-linecap="round" stroke-linejoin="round" d="{G["flame"]}"/>'
            + f'<path fill="{ink}" d="{G["text"]}"/>'
            + f'<path fill="{ink}" fill-rule="evenodd" d="{G["lens"]}"/>')


def save(name, content):
    (OUT / name).write_text(content)


# 1 · Isologo a color: para fondos claros y para fondos oscuros
save("firebooth-isologo.svg", doc(VB, isologo(CARBON, "url(#fire)", gradient("fire")), "FireBooth"))
save("firebooth-isologo-oscuro.svg", doc(VB, isologo(CREMA, "url(#fire)", gradient("fire", FIRE_STOPS_DARK)), "FireBooth"))
# Fuente para negro / blanco / una tinta: todo en un color
save("firebooth-isologo-master.svg", doc(VB, isologo(CARBON, CARBON), "FireBooth"))

# 2 · Logotipo solo (sin flama): encabezados, firmas de correo, espacios muy horizontales
wx0, wx1 = G["x0"] - 8, G["xe"] + 8
wy0, wy1 = G["top"] - 8, G["bottom"] + 8
WVB = f"{wx0:.1f} {wy0:.1f} {wx1 - wx0:.1f} {wy1 - wy0:.1f}"
word_body = lambda ink: f'<path fill="{ink}" d="{G["text"]}"/><path fill="{ink}" fill-rule="evenodd" d="{G["lens"]}"/>'
save("firebooth-logotipo.svg", doc(WVB, word_body(CARBON), "FireBooth"))
save("firebooth-logotipo-oscuro.svg", doc(WVB, word_body(CREMA), "FireBooth"))

# 3 · Ícono: el lente solo. Versión completa y versión simplificada para 16–48 px
save("firebooth-lente.svg", doc("0 0 256 256", f'<path fill="{CARBON}" fill-rule="evenodd" d="{I.lens(128, 128, 118)}"/>', "FireBooth"))


def lens_small(cx, cy, r):
    """Para tamaños chicos: barril y 6 hojas con separaciones anchas; sin anillo fino ni reflejo."""
    d = I.ring(cx, cy, r, r * 0.80)
    d += I.iris(cx, cy, r * 0.68, r * 0.30, r * 0.10)
    return d


save("firebooth-lente-chico.svg", doc("0 0 256 256", f'<path fill="{CARBON}" fill-rule="evenodd" d="{lens_small(128, 128, 118)}"/>', "FireBooth"))
print("ok", VB)
