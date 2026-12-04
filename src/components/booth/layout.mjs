// Distribución del mundo: un cuarto inflable con la cabina de cámara adentro
// y una impresora independiente en su mesa. Compartida por el build y la figura viva.
// Unidades ≈ 1 px del objeto real; x e y sobre el piso, z hacia arriba.

export const WIDTH = 680;
export const HEIGHT = 600;
export const AZIMUTH = 52;
export const ELEVATION = 32;

export const PLATE = { x: -196, y: -182, w: 392, d: 372, r: 10 };
export const PLATE_H = 10;
export const FOOT_H = 5;

/* ── Cuarto inflable (vista en corte: las paredes cercanas van cortadas) ── */
export const ROOM = { x0: -170, x1: 170, y0: -160, y1: 150 };
export const WALL_T = 22;
export const ROOM_H = 288;
export const CUT = 54;
export const DOOR = { x0: -52, x1: 52 };
export const PILLAR_R = 19;
export const BACK_FACE = ROOM.y0 + WALL_T; // cara interior del fondo, y = -138
export const LEFT_FACE = ROOM.x0 + WALL_T; // cara interior izquierda, x = -148

/* ── Cabina de cámara, contra la pared del fondo ── */
const KY = -84; // desplazamiento de la cabina hacia el fondo

export const PLINTH = { x: -30, y: -24 + KY, w: 60, d: 46, r: 4 };
export const PLINTH_H = 6;
export const COL = { x: -26, y: -20 + KY, w: 52, d: 38, r: 3 };
export const COL_TOP = 104;
export const COL_FRONT = COL.y + COL.d;
export const COL_SIDE = COL.x + COL.w;

export const PANEL = { x: -34, y: COL_FRONT, w: 68, d: 20, r: 2.5 };
export const PANEL_Z = 104;
export const PANEL_TOP = 112;

export const HEAD = { x: -40, y: -28 + KY, w: 80, d: 54, r: 4 };
export const HEAD_Z = 112;
export const HEAD_TOP = 192;
export const FRONT = HEAD.y + HEAD.d;
export const HEAD_SIDE = HEAD.x + HEAD.w;

export const BEZEL = { x0: -30, x1: 30, z0: 118, z1: 162, r: 3, depth: 1.4 };
export const SCREEN = { x0: -26, x1: 26, z0: 122, z1: 158, r: 2, depth: 2.6 };
export const LENS = { x: 0, z: 176, r: 8, depth: 4 };
export const FLASH_WINDOWS = [
    { x0: -32, x1: -16, z0: 171, z1: 181, r: 2, depth: 1.6 },
    { x0: 16, x1: 32, z0: 171, z1: 181, r: 2, depth: 1.6 },
];

export const BUTTON = [14, COL_FRONT + 11];
export const BUTTON_TRAVEL = 2.2;

/* ── Impresora independiente sobre su mesa ── */
export const TABLE = { x: 84, y: 22, w: 60, d: 44, r: 3 };
export const TABLE_Z = 62;
export const TABLE_TOP = 66;
export const PRINTER = { x: TABLE.x + 6, y: TABLE.y + 4, w: 48, d: 32, r: 4 };
export const PRINTER_TOP = 92;
export const PRINTER_FRONT = PRINTER.y + PRINTER.d;
const PCX = PRINTER.x + PRINTER.w / 2 - 4; // eje de la ranura, algo a la izquierda del botón
export const PSLOT = { x0: PCX - 10, x1: PCX + 10, z0: 77, z1: 81, r: 1, depth: 4 };
export const TRAY = { x: PCX - 12, y: PRINTER_FRONT, w: 24, d: 42, r: 2 };
export const TRAY_Z = 74.6;
export const TRAY_TOP = 76;
export const LIP = { x: PCX - 12, y: PRINTER_FRONT + 38, w: 24, d: 4, r: 1 };
export const LIP_TOP = 78.2;
/** Tira de 3 fotos: 14 de ancho, 38 de largo. */
export const STRIP = { x: PCX - 7, w: 14, z: 76.1, h: 0.5, len: 38, from: PRINTER_FRONT };
export const FRAME = { lead: 1.6, len: 10, gap: 1.2, inset: 1.5 };

/* ── Caja de accesorios con sombrero ── */
export const CRATE = { x: -134, y: 36, w: 44, d: 34, r: 1.5 };
export const CRATE_TOP = 24;
export const HAT = [-112, 53];
