// Construye la figura isométrica de FireBooth con el kit de anatomy:
// un cuarto inflable (en corte) con la cabina de cámara adentro y una impresora
// independiente en su mesa. Escribe la geometría estática en
// src/components/booth/art.generated.ts.
//   npm run booth                                  → genera el módulo
//   node scripts/booth/build.mjs --page out.html   → además, una página suelta para revisar
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../src/components/iso/iso-kit.mjs";
import * as G from "../../src/components/iso/lathe.mjs";
import * as W from "../../src/components/booth/layout.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const { ROOM, WALL_T, ROOM_H, CUT, PILLAR_R } = W;

const P = k.fitProjection(
    [
        ...k.boxCorners(W.PLATE, -W.PLATE_H - W.FOOT_H, 0),
        ...k.boxCorners({ x: ROOM.x0, y: ROOM.y0, w: ROOM.x1 - ROOM.x0, d: ROOM.y1 - ROOM.y0, r: 0 }, 0, ROOM_H + PILLAR_R),
    ],
    W.WIDTH,
    W.HEIGHT,
    { pad: 22, azimuth: W.AZIMUTH, elevation: W.ELEVATION },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

/** Plano de una cara vertical en y: coordenadas locales (x, −z). */
const planeOf = (y) => k.sideMatrix([0, y], 0, P, "left");
/** Rectángulo redondeado en coordenadas de cara. */
const flat = (x0, z0, x1, z1, r, steps = 6) =>
    k.pathOf(k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, steps).map(([u, z]) => [u, -z]), true);
/** Ranura cerrada sobre una cara vertical en x (ventilas laterales). */
const sideSlotX = (x, y, z0, z1, half = 0.8) =>
    k.pathOf(k.roundedPlan({ x: y - half, y: z0, w: half * 2, d: z1 - z0, r: half }, 4).map(([u, z]) => at([x, u, z])), true);
const rowOf = (from, to, step) => Array.from({ length: Math.floor((to - from) / step + 1e-9) + 1 }, (_, i) => from + i * step);
const planOf = (x0, y0, x1, y1, r) => ({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r });

let clips = 0;
/**
 * Un hueco en una cara frontal (y): paredes internas sombreadas por orientación,
 * fondo en el plano y − depth y contenido recortado a la abertura.
 */
function recess({ x0, x1, z0, z1, r, depth }, y, back = "", backClass = "booth-well", inside = "", { part } = {}) {
    const id = `booth-clip-${clips++}`;
    const ring = k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, 6);
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const { sinA } = k.cameraOf(P);
    const tops = [];
    const sides = [[], [], [], []];
    ring.forEach(([ax, az], index) => {
        const [bx, bz] = ring[(index + 1) % ring.length];
        const length = Math.hypot(bx - ax, bz - az) || 1;
        let [nx, nz] = [(bz - az) / length, -(bx - ax) / length];
        if (nx * (cx - (ax + bx) / 2) + nz * (cz - (az + bz) / 2) < 0) [nx, nz] = [-nx, -nz];
        if (nx <= 0 && nz <= 0) return;
        const quad = k.pathOf([at([ax, y, az]), at([bx, y, bz]), at([bx, y - depth, bz]), at([ax, y - depth, az])], true);
        if (nz >= nx) tops.push(quad);
        else sides[Math.min(3, Math.max(0, Math.floor(((nx * -sinA + 1) / 2) * 4)))].push(quad);
    });
    const shape = flat(x0, z0, x1, z1, r);
    return [
        `<clipPath id="${id}"><path transform="${planeOf(y)}" d="${shape}"/></clipPath>`,
        `<g clip-path="url(#${id})">`,
        `<path class="iso-top" d="${tops.join("")}"/>`,
        ...sides.map((d, shade) => (d.length ? `<path class="iso-shade" data-shade="${shade}" d="${d.join("")}"/>` : "")),
        `<g transform="${planeOf(y - depth)}"${part ? ` data-part="${part}"` : ""}><path class="${backClass}" d="${shape}"/>${back}<path class="iso-line" data-tone="faint" d="${shape}"/></g>`,
        inside,
        `</g>`,
        `<g transform="${planeOf(y)}"><path class="iso-line" data-tone="lo" d="${shape}"/></g>`,
    ].join("");
}

/* ── Base ─────────────────────────────────────────────────────────── */
function plate() {
    const { PLATE, PLATE_H, FOOT_H } = W;
    const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
    for (const [x, y] of byDepth(k.corners(PLATE, 24))) {
        out.push(S(k.cylinder(x, y, 8, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
        out.push(S(k.cylinder(x, y, 6.2, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
    }
    out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid", inner: L(k.sideSeam(PLATE, -4, P, 8), { tone: "faint" }) }));
    out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
    const screws = k.corners(PLATE, 10);
    out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
    out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));

    // Regla a lo largo del borde frontal
    const strip = { x: -150, y: PLATE.y + PLATE.d - 15, w: 300, d: 7, r: 1 };
    out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
    const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 5, 5, strip.y + 0.8, 0.6, [2, 3.6], P);
    out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
    out.push(D([at([strip.x + 2, strip.y + 3.5, 0.6]), at([strip.x + strip.w - 2, strip.y + 3.5, 0.6])], { size: 0.45 }));

    // Placa de datos
    const label = { x: 128, y: 160, w: 40, d: 11, r: 1.2 };
    out.push(S(k.slabOf(label, 0, 0.8, P, 3), { tone: "lo", crease: "none" }));
    out.push(L(k.planOutline(k.insetPlan(label, 1.6), 0.8, P, 3), { tone: "faint" }));
    out.push(L([26, 18].map((w, i) => k.lineOnTop([label.x + 4, label.y + 3.6 + i * 3], [label.x + 4 + w, label.y + 3.6 + i * 3], 0.8, P)).join(""), { tone: "lo", free: true }));
    out.push(D([at([label.x + label.w - 3, label.y + label.d / 2, 0.8])], { size: 0.45 }));
    return out.join("");
}

/* ── Cuarto inflable ──────────────────────────────────────────────── */
const BACK_WALL = planOf(ROOM.x0, ROOM.y0, ROOM.x1, ROOM.y0 + WALL_T, WALL_T / 2);
const LEFT_WALL = planOf(ROOM.x0, ROOM.y0, ROOM.x0 + WALL_T, ROOM.y1, WALL_T / 2);
const RIGHT_WALL = planOf(ROOM.x1 - WALL_T, ROOM.y0, ROOM.x1, ROOM.y1, WALL_T / 2);
const FRONT_LEFT = planOf(ROOM.x0, ROOM.y1 - WALL_T, W.DOOR.x0, ROOM.y1, WALL_T / 2);
const FRONT_RIGHT = planOf(W.DOOR.x1, ROOM.y1 - WALL_T, ROOM.x1, ROOM.y1, WALL_T / 2);
const MAT = planOf(W.LEFT_FACE, W.BACK_FACE, ROOM.x1 - WALL_T, ROOM.y1 - WALL_T, 4);
const corner = (cx, cy) => [cx === "l" ? ROOM.x0 + PILLAR_R - 8 : ROOM.x1 - PILLAR_R + 8, cy === "b" ? ROOM.y0 + PILLAR_R - 8 : ROOM.y1 - PILLAR_R + 8];

/** Pared inflable completa: bisel suave y la costura del bolster superior. */
function tallWall(plan) {
    return S(k.slabOf(plan, 0, ROOM_H, P, 10, 2.2), {
        tone: "mid",
        inner: L(k.sideSeam(plan, ROOM_H - 26, P, 10) + k.sideSeam(plan, 10, P, 10), { tone: "faint" }),
    });
}

/** Pared cortada: se ve la sección del corte en su tope. */
function cutWall(plan) {
    return (
        S(k.slabOf(plan, 0, CUT, P, 10, 1.2), { tone: "mid", inner: L(k.sideSeam(plan, 10, P, 10), { tone: "faint" }) }) +
        L(k.planOutline(k.insetPlan(plan, 3.4), CUT, P, 10), { tone: "faint" })
    );
}

/** Poste inflable con bandas; los del fondo terminan en domo, los del frente van cortados. */
function pillar([cx, cy], full) {
    const top = full ? ROOM_H : CUT;
    const bands = rowOf(36, top - 12, 52).map((z) => k.sideArc(cx, cy, PILLAR_R, z, P, 40)).join("");
    const out = [S(k.cylinder(cx, cy, PILLAR_R, 0, top, P, 56, full ? 0 : 1), { tone: "mid", crease: full ? "none" : "faint", inner: L(bands, { tone: "faint" }) })];
    if (full) out.push(S(G.sphereOf([cx, cy, top], PILLAR_R, P, { steps: 56 }), { tone: "mid" }));
    else out.push(L(k.ring(cx, cy, PILLAR_R - 3.4, top, P, 40), { tone: "faint" }));
    return out.join("");
}

function backWall() {
    const out = [tallWall(BACK_WALL)];
    const y = W.BACK_FACE;
    // Baffles verticales (costuras de las cámaras de aire)
    const seams = [-128, -96, -64, 64, 96, 128].map((x) => k.segment([x, y, 0], [x, y, ROOM_H], P)).join("");
    out.push(L(seams, { tone: "faint" }));
    // Tira LED bajo el bolster y el logo del fondo
    out.push(`<g transform="${planeOf(y)}">`);
    out.push(`<path class="booth-ledbar" d="${flat(-140, ROOM_H - 40, 140, ROOM_H - 35, 2.5)}"/>`);
    out.push(`<path data-part="led-glow" class="booth-glow" d="${flat(-140, ROOM_H - 40, 140, ROOM_H - 35, 2.5)}" style="opacity:0"/>`);
    out.push(L(flat(-140, ROOM_H - 40, 140, ROOM_H - 35, 2.5), { tone: "lo" }));
    out.push(`</g>`);
    out.push(`<g class="booth-brand">${k.faceTextSvg(k.sideMatrix([0, y], 214, P, "left"), "FireBooth", { size: 30, tone: "mid", anchor: "middle" })}</g>`);
    return out.join("");
}

function leftWall() {
    const out = [tallWall(LEFT_WALL)];
    const x = W.LEFT_FACE;
    out.push(L([-96, -56, -16, 24, 64, 104].map((y) => k.segment([x, y, 0], [x, y, ROOM_H], P)).join(""), { tone: "faint" }));
    return out.join("");
}

function mat() {
    const out = [S(k.slabOf(MAT, 0, 1.6, P, 3), { tone: "lo", crease: "none" })];
    out.push(L(k.planOutline(k.insetPlan(MAT, 6), 1.6, P, 3), { tone: "faint" }));
    return out.join("");
}

/** Charco de luz del flash sobre el tapete (opacidad viva). */
function pool() {
    const ring = k.circleRing(0, 0, 1, 64).map(([x, y]) => [x * 92, -6 + y * 62]);
    return `<path data-part="pool" class="booth-pool" d="${k.onTop(ring, 1.7, P, true)}" style="opacity:0"/>`;
}

/* ── Cabina de cámara ─────────────────────────────────────────────── */
function column() {
    const out = [`<path class="iso-halo" d="${k.haloOf(W.PLINTH, 0, 6, P)}"/>`];
    out.push(S(k.slabOf(W.PLINTH, 1.6, W.PLINTH_H - 1.6, P, 6, 0.6), { tone: "lo" }));
    out.push(D(k.corners(W.PLINTH, 3).map(([x, y]) => at([x, y, W.PLINTH_H])), { size: 0.45 }));
    out.push(
        S(k.slabOf(W.COL, W.PLINTH_H, W.COL_TOP - W.PLINTH_H, P, 6, 1), {
            tone: "mid",
            inner: L(k.sideSeam(W.COL, 20, P, 6) + k.sideSeam(W.COL, 98, P, 6), { tone: "faint" }),
        }),
    );
    out.push(L(rowOf(W.COL.y + 6, W.COL.y + W.COL.d - 8, 3.2).map((y) => sideSlotX(W.COL_SIDE, y, 56, 86)).join(""), { tone: "faint" }));
    // Puerta de servicio con cerradura
    out.push(`<g transform="${planeOf(W.COL_FRONT)}">${L(flat(-20, 32, 20, 94, 2), { tone: "lo" })}${L(flat(-17, 35, 17, 91, 1.4), { tone: "faint" })}</g>`);
    out.push(L(k.sideRing([12, W.COL_FRONT, 64], 1.6, "y", P, 16), { tone: "mid" }));
    out.push(D([at([12, W.COL_FRONT, 64])], { size: 0.45, tone: "hi" }));
    out.push(D([[-17, 33.6], [17, 33.6], [-17, 92.4], [17, 92.4]].map(([x, z]) => at([x, W.COL_FRONT, z])), { size: 0.4 }));
    return out.join("");
}

function head() {
    const { HEAD, HEAD_Z, HEAD_TOP, FRONT } = W;
    const out = [];
    out.push(
        S(k.slabOf(HEAD, HEAD_Z, HEAD_TOP - HEAD_Z, P, 8, 1.4), {
            tone: "mid",
            inner: L(k.sideSeam(HEAD, HEAD_TOP - 8, P, 8) + k.sideSeam(HEAD, HEAD_Z + 3, P, 8), { tone: "faint" }),
        }),
    );
    const grip = { x: -24, y: HEAD.y + 7, w: 48, d: 10, r: 5 };
    out.push(L(k.planOutline(grip, HEAD_TOP, P, 8), { tone: "lo" }));
    out.push(L(k.planOutline(k.insetPlan(grip, 2), HEAD_TOP, P, 8), { tone: "faint" }));
    out.push(D(k.corners(HEAD, 4).map(([x, y]) => at([x, y, HEAD_TOP])), { size: 0.45 }));
    out.push(L(rowOf(HEAD.y + 8, HEAD.y + HEAD.d - 12, 3.4).map((y) => sideSlotX(W.HEAD_SIDE, y, 138, 176)).join(""), { tone: "faint" }));
    out.push(`<g transform="${planeOf(FRONT)}">${L(flat(HEAD.x + 4, HEAD_Z + 6, HEAD.x + HEAD.w - 4, HEAD_TOP - 11, 3), { tone: "faint" })}</g>`);

    out.push(recess(W.BEZEL, FRONT, "", "booth-bezel", recess(W.SCREEN, FRONT - W.BEZEL.depth, screen(), "booth-glass", "", { part: "screen" })));
    out.push(D([[W.BEZEL.x0 + 2.4, W.BEZEL.z0 + 2.4], [W.BEZEL.x1 - 2.4, W.BEZEL.z0 + 2.4], [W.BEZEL.x0 + 2.4, W.BEZEL.z1 - 2.4], [W.BEZEL.x1 - 2.4, W.BEZEL.z1 - 2.4]].map(([x, z]) => at([x, FRONT, z])), { size: 0.4 }));

    const { x: lx, z: lz, r: lr } = W.LENS;
    const lensBack = [
        `<circle class="booth-iris" cx="${lx}" cy="${-lz}" r="${lr - 2.2}"/>`,
        `<circle class="iso-line" data-tone="lo" cx="${lx}" cy="${-lz}" r="${lr - 2.2}"/>`,
        `<circle class="iso-line" data-tone="faint" cx="${lx}" cy="${-lz}" r="${lr - 4.4}"/>`,
        `<circle class="booth-pupil" cx="${lx}" cy="${-lz}" r="2.2"/>`,
        `<path class="iso-line" data-tone="hi" data-free="both" d="M${lx - 3.4} ${-lz - 2.6}A4.2 4.2 0 0 1 ${lx - 0.6} ${-lz - 4.2}"/>`,
    ].join("");
    out.push(recess({ x0: lx - lr, x1: lx + lr, z0: lz - lr, z1: lz + lr, r: lr, depth: W.LENS.depth }, FRONT, lensBack, "booth-dark"));
    out.push(`<g transform="${planeOf(FRONT)}"><circle class="iso-line" data-tone="faint" cx="${lx}" cy="${-lz}" r="${lr + 2.4}"/></g>`);
    out.push(D([at([lx + lr + 5, FRONT, lz + 4])], { size: 0.6, tone: "hi" }));

    W.FLASH_WINDOWS.forEach((win, i) => {
        const slats = rowOf(win.z0 + 2.5, win.z1 - 2.5, 2.5).map((z) => `M${win.x0} ${-z}H${win.x1}`).join("");
        const back = `<path class="iso-line" data-tone="faint" d="${slats}"/><path data-part="flash-${i}" class="booth-glow" d="${flat(win.x0, win.z0, win.x1, win.z1, win.r)}" style="opacity:0"/>`;
        out.push(recess(win, FRONT, back, "booth-diffuser"));
    });
    return out.join("");
}

/** Lo que muestra la pantalla, dibujado en el plano de la cara (x, −z). */
function screen() {
    const s = W.SCREEN;
    const cx = (s.x0 + s.x1) / 2;
    const scan = [];
    for (let z = s.z0 + 1.2; z < s.z1; z += 1.6) scan.push(`M${s.x0} ${(-z).toFixed(1)}H${s.x1}`);
    const corner = (x, z, dx, dz) => `M${x + dx * 5} ${-z}H${x}V${-(z + dz * 5)}`;
    const view = [corner(s.x0 + 4, s.z1 - 4, 1, -1), corner(s.x1 - 4, s.z1 - 4, -1, -1), corner(s.x0 + 4, s.z0 + 4, 1, 1), corner(s.x1 - 4, s.z0 + 4, -1, 1)].join("");
    const person = (x, h) =>
        `<circle cx="${x}" cy="${-(s.z0 + 13 + h)}" r="3.6"/><path d="M${x - 8} ${-s.z0}C${x - 8} ${-(s.z0 + 8 + h)} ${x + 8} ${-(s.z0 + 8 + h)} ${x + 8} ${-s.z0}Z"/>`;
    return [
        `<path class="booth-scan" d="${scan.join("")}"/>`,
        `<g data-part="live-view"><g class="booth-people">${person(cx - 7, 0)}${person(cx + 7, 2)}</g><path class="booth-ui" d="${view}"/><circle class="booth-rec" cx="${s.x1 - 7}" cy="${-(s.z1 - 6)}" r="1.1"/></g>`,
        `<text data-part="digit" class="booth-digit" x="${cx}" y="${-(s.z0 + 10)}" font-size="22" text-anchor="middle" style="opacity:0">3</text>`,
        `<g data-part="printing" style="opacity:0"><text class="booth-small" x="${cx}" y="${-(s.z0 + 16)}" font-size="4.4" text-anchor="middle" data-part="status">IMPRIMIENDO</text><path class="booth-ui" d="M${cx - 6} ${-(s.z0 + 9)}h12"/></g>`,
        `<g data-part="dots">${[-1, 0, 1].map((i, n) => `<circle data-dot="${n}" class="booth-dot" cx="${cx + i * 5}" cy="${-(s.z1 - 5)}" r="1.1"/>`).join("")}</g>`,
        `<path data-part="screen-flash" class="booth-flash" d="${flat(s.x0, s.z0, s.x1, s.z1, s.r)}" style="opacity:0"/>`,
    ].join("");
}

function panel() {
    const { PANEL, PANEL_Z, PANEL_TOP } = W;
    const out = [];
    out.push(S(k.slabOf(PANEL, PANEL_Z, PANEL_TOP - PANEL_Z, P, 4, 0.6), { tone: "mid" }));
    out.push(D([[PANEL.x + 3, PANEL.y + PANEL.d - 3], [PANEL.x + PANEL.w - 3, PANEL.y + PANEL.d - 3]].map(([x, y]) => at([x, y, PANEL_TOP])), { size: 0.45 }));
    out.push(D(k.dotGrid(-28, W.FRONT + 3.6, 6, 3, 2.4, PANEL_TOP, P), { size: 0.38, tone: "lo" }));
    out.push(L(k.planOutline({ x: -30, y: W.FRONT + 1.8, w: 16, d: 8.6, r: 1.4 }, PANEL_TOP, P, 3), { tone: "faint" }));
    out.push(`<g data-part="led">${D([at([-6, W.FRONT + 6, PANEL_TOP])], { size: 0.8, tone: "hi" })}</g>`);
    const [bx, by] = W.BUTTON;
    out.push(S(k.cylinder(bx, by, 6.2, PANEL_TOP, 1.2, P, 40, 0.4), { tone: "mid" }));
    out.push(L(k.ring(bx, by, 5.2, PANEL_TOP + 1.2, P, 40), { tone: "lo" }));
    return out.join("");
}

function buttonCap() {
    const [bx, by] = W.BUTTON;
    const z = W.PANEL_TOP + 1.2 - W.BUTTON_TRAVEL;
    return [
        S(k.cylinder(bx, by, 4.4, z, 3 + W.BUTTON_TRAVEL, P, 36, 0.5), { tone: "hi", lit: true, className: "booth-cap" }),
        L(k.ring(bx, by, 2.6, z + 3 + W.BUTTON_TRAVEL, P, 28), { tone: "faint" }),
    ].join("");
}

/** Cable de datos de la cabina a la impresora, por el tapete. */
function cable() {
    const [lx, ly] = [W.TABLE.x + 4, W.TABLE.y + 4];
    return k.wireSvg(at([W.PLINTH.x + W.PLINTH.w, W.PLINTH.y + 18, 3]), at([lx - 3, ly, 2]), {
        via: [at([46, W.PLINTH.y + 18, 2]), at([46, ly, 2])],
        tone: "mid",
        size: 1.1,
    });
}

/* ── Impresora independiente ──────────────────────────────────────── */
function table() {
    const { TABLE, TABLE_Z, TABLE_TOP } = W;
    const out = [`<path class="iso-halo" d="${k.haloOf(TABLE, 0, 4, P)}" style="opacity:.5"/>`];
    for (const [x, y] of byDepth(k.corners(TABLE, 4))) out.push(S(k.cylinder(x, y, 2.4, 1.6, TABLE_Z - 1.6, P, 18), { tone: "mid", crease: "none" }));
    out.push(S(k.slabOf(TABLE, TABLE_Z, TABLE_TOP - TABLE_Z, P, 4, 0.8), { tone: "mid" }));
    return out.join("");
}

function printer() {
    const { PRINTER, TABLE_TOP, PRINTER_TOP, PRINTER_FRONT } = W;
    const out = [`<path class="iso-halo" d="${k.haloOf(k.insetPlan(PRINTER, 2), TABLE_TOP, 1, P)}" style="filter:blur(4px);opacity:.5"/>`];
    // Patas de goma
    for (const [x, y] of byDepth(k.corners(PRINTER, 5))) out.push(S(k.cylinder(x, y, 2, TABLE_TOP, 1.2, P, 16), { tone: "lo" }));
    out.push(
        S(k.slabOf(PRINTER, TABLE_TOP + 1.2, PRINTER_TOP - TABLE_TOP - 1.2, P, 6, 1), {
            tone: "mid",
            inner: L(k.sideSeam(PRINTER, PRINTER_TOP - 6, P, 6), { tone: "faint" }),
        }),
    );
    // Tapa del papel con bisagra, botón de encendido y LED
    const door = { x: PRINTER.x + 5, y: PRINTER.y + 5, w: PRINTER.w - 10, d: PRINTER.d - 14, r: 2 };
    out.push(L(k.planOutline(door, PRINTER_TOP, P, 4), { tone: "lo" }));
    out.push(L(k.planOutline({ x: door.x + 14, y: door.y + door.d - 5, w: 10, d: 3, r: 1.5 }, PRINTER_TOP, P, 4), { tone: "faint" }));
    const [px, py] = [PRINTER.x + PRINTER.w - 7, PRINTER.y + PRINTER.d - 4.5];
    out.push(S(k.cylinder(px, py, 2.2, PRINTER_TOP, 0.8, P, 20), { tone: "mid" }));
    out.push(`<g data-part="printer-led">${D([at([px - 7, py, PRINTER_TOP])], { size: 0.7, tone: "hi" })}</g>`);
    // Ventilas laterales
    out.push(L(rowOf(PRINTER.y + 6, PRINTER.y + PRINTER.d - 8, 3).map((y) => sideSlotX(PRINTER.x + PRINTER.w, y, TABLE_TOP + 6, PRINTER_TOP - 10)).join(""), { tone: "faint" }));
    // Ranura de salida
    out.push(recess(W.PSLOT, PRINTER_FRONT, `<path class="iso-line" data-tone="lo" d="M${W.PSLOT.x0} ${-(W.PSLOT.z0 + 1.2)}H${W.PSLOT.x1}"/>`, "booth-dark"));
    return out.join("");
}

function tray() {
    const { TRAY, TRAY_Z, TRAY_TOP, PRINTER_FRONT } = W;
    const out = [];
    for (const x of [TRAY.x + 2, TRAY.x + TRAY.w - 4.5]) out.push(S(k.slabOf({ x, y: PRINTER_FRONT, w: 2.5, d: 8, r: 0.5 }, W.TABLE_TOP + 1.2, TRAY_Z - W.TABLE_TOP - 1.2, P, 2, 0.3), { tone: "mid" }));
    out.push(S(k.slabOf(TRAY, TRAY_Z, TRAY_TOP - TRAY_Z, P, 4, 0.4), { tone: "mid" }));
    out.push(L(k.lineOnTop([TRAY.x + 2.2, TRAY.y], [TRAY.x + 2.2, W.LIP.y], TRAY_TOP, P) + k.lineOnTop([TRAY.x + TRAY.w - 2.2, TRAY.y], [TRAY.x + TRAY.w - 2.2, W.LIP.y], TRAY_TOP, P), { tone: "faint" }));
    return out.join("");
}

function lip() {
    return S(k.slabOf(W.LIP, W.TRAY_TOP, W.LIP_TOP - W.TRAY_TOP, P, 2, 0.3), { tone: "mid" });
}

/* ── Caja de accesorios con sombrero ──────────────────────────────── */
function crate() {
    const { CRATE, CRATE_TOP } = W;
    const out = [`<path class="iso-halo" d="${k.haloOf(CRATE, 1.6, 4, P)}"/>`];
    out.push(S(k.slabOf(CRATE, 1.6, CRATE_TOP - 1.6, P, 3, 0.6), { tone: "mid", inner: L(k.sideSeam(CRATE, 9, P, 3) + k.sideSeam(CRATE, 16.5, P, 3), { tone: "faint" }) }));
    out.push(L(k.planOutline(k.insetPlan(CRATE, 2.4), CRATE_TOP, P, 3), { tone: "lo" }));
    out.push(D(k.corners(CRATE, 1.6).map(([x, y]) => at([x, y, CRATE_TOP])), { size: 0.4 }));
    out.push(`<g transform="${planeOf(CRATE.y + CRATE.d)}">${L(flat(CRATE.x + 14, 18, CRATE.x + 30, 21.4, 1.7, 4), { tone: "lo" })}</g>`);
    const [hx, hy] = W.HAT;
    out.push(`<path class="iso-halo" d="${k.haloOf({ x: hx - 12, y: hy - 12, w: 24, d: 24, r: 12 }, CRATE_TOP, 0.4, P)}" style="filter:blur(3px);opacity:.5"/>`);
    out.push(S(k.cylinder(hx, hy, 13, CRATE_TOP + 0.4, 1, P, 48, 0.4), { tone: "mid" }));
    out.push(S(k.cylinder(hx, hy, 6.2, CRATE_TOP + 1.4, 2.2, P, 32), { tone: "lo", crease: "none" }));
    out.push(S(k.cylinder(hx, hy, 5.8, CRATE_TOP + 3.6, 6, P, 32, 0.5), { tone: "mid" }));
    out.push(L(k.ring(hx, hy, 3.2, CRATE_TOP + 9.6, P, 24), { tone: "faint" }));
    return out.join("");
}

const defs = `<defs><linearGradient id="booth-fire" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd27a"/><stop offset=".35" stop-color="#ff7a3d"/><stop offset=".7" stop-color="#e8322b"/><stop offset="1" stop-color="#8f1d22"/></linearGradient></defs>`;

const svg = k.figureSvg({
    width: W.WIDTH,
    height: W.HEIGHT,
    label:
        "Cabina fotográfica FireBooth: un cuarto inflable, dibujado en corte, con postes de domo y la marca FireBooth en la pared del fondo. Adentro, contra el fondo, la cabina de cámara con pantalla, lente, dos ventanas de flash y una repisa con el botón; a un lado, una impresora independiente sobre su mesa, unida a la cabina por un cable; al frente, una caja de accesorios con un sombrero. Al presionar el botón, la pantalla cuenta 3, 2, 1 tres veces, el flash ilumina el cuarto en cada toma y la tira de tres fotos sale por la impresora.",
    body: [
        defs,
        plate(),
        backWall(),
        leftWall(),
        pillar(corner("l", "b"), true),
        pillar(corner("r", "b"), true),
        mat(),
        pool(),
        cable(),
        column(),
        head(),
        panel(),
        `<g data-part="cap">${buttonCap()}</g>`,
        crate(),
        table(),
        printer(),
        tray(),
        `<g data-part="strip"></g>`,
        lip(),
        cutWall(RIGHT_WALL),
        cutWall(FRONT_LEFT),
        cutWall(FRONT_RIGHT),
        pillar(corner("l", "f"), false),
        pillar(corner("r", "f"), false),
    ],
    className: "booth-svg",
});

const module = `// Generado por scripts/booth/build.mjs: no editar a mano.
export const BOOTH_SVG: string = ${JSON.stringify(svg)};
export const BOOTH_P = ${JSON.stringify(P)} as const;
`;
writeFileSync(join(ROOT, "src/components/booth/art.generated.ts"), module);
console.log(`wrote art.generated.ts · ${(svg.length / 1024).toFixed(1)} KB · ${(svg.match(/<path/g) || []).length} paths · ${(svg.match(/iso-solid/g) || []).length} solids`);

const pageAt = process.argv.indexOf("--page");
if (pageAt > 0) {
    const out = process.argv[pageAt + 1];
    const body = k.plateHtml({ fig: "Fig 1", title: "La cabina", hint: "Presiona el botón", readout: "lista", body: `<div class="iso-stage">${svg}</div>` });
    const css = readFileSync(join(ROOT, "src/components/booth/booth.css"), "utf8");
    writeFileSync(out, k.pageHtml({ title: "FireBooth", theme: "dark", body }).replace('<body class="iso"', '<body class="iso booth"').replace("</style>", css + "</style>"));
    console.log("wrote", out);
}
