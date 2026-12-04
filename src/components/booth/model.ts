/**
 * Modelo puro de una sesión en la cabina inflable. Todo lo que la figura muestra
 * (pantalla, flash, tira, lectura) sale de aquí.
 *
 *  - 3 tomas por sesión, con cuenta regresiva 3-2-1 de un segundo por número.
 *  - Tras cada flash la pantalla muestra la toma un momento antes de la siguiente cuenta.
 *  - La tira sale por una impresora independiente. La figura no muestra cuánto
 *    tarda: la animación de impresión está acortada a propósito.
 */
export const SHOTS = 3;
export const COUNT = 3;
export const REVIEW = 0.7;
/** Duración de la animación de impresión (comprimida; no es el tiempo real). */
export const PRINT = 5;
export const PRESENT = 4;
export const TAKE = 0.8;

export const SHOT_SPAN = COUNT + REVIEW;
export const SHOOT_END = SHOTS * SHOT_SPAN;
export const PRINT_END = SHOOT_END + PRINT;
export const SESSION = PRINT_END + PRESENT + TAKE;

export type Phase = "idle" | "countdown" | "flash" | "printing" | "ready" | "taken";

export interface BoothState {
    phase: Phase;
    /** Toma en curso, 1..3 (0 en reposo). */
    shot: number;
    /** Número que muestra la cuenta: 3, 2 o 1 (0 si no cuenta). */
    count: number;
    /** Tomas ya hechas, 0..3. */
    taken: number;
    /** Envolvente del flash, 0..1: ataque de 40 ms, caída exponencial de 220 ms. */
    flash: number;
    /** Avance de la impresión, 0..1. */
    print: number;
    /** Opacidad de la tira mientras alguien la recoge. */
    strip: number;
}

const flashAt = (since: number) => (since < 0 ? 0 : since < 0.04 ? since / 0.04 : Math.exp(-(since - 0.04) / 0.22));

/** Estado de la cabina a `t` segundos de haber presionado el botón (t < 0: en reposo). */
export function stateAt(t: number): BoothState {
    const rest: BoothState = { phase: "idle", shot: 0, count: 0, taken: 0, flash: 0, print: 0, strip: 0 };
    if (t < 0 || t >= SESSION) return rest;

    if (t < SHOOT_END) {
        const index = Math.floor(t / SHOT_SPAN);
        const local = t - index * SHOT_SPAN;
        // El flash dispara al terminar la cuenta de esta toma; su cola puede seguir en la siguiente.
        const flash = Math.max(flashAt(local - COUNT), index > 0 ? flashAt(local + SHOT_SPAN - COUNT) : 0);
        if (local < COUNT) {
            return { ...rest, phase: "countdown", shot: index + 1, count: COUNT - Math.floor(local), taken: index, flash };
        }
        return { ...rest, phase: "flash", shot: index + 1, taken: index + 1, flash };
    }

    if (t < PRINT_END) {
        const tail = flashAt(t - (SHOOT_END - REVIEW));
        const print = (t - SHOOT_END) / PRINT;
        return { ...rest, phase: "printing", taken: SHOTS, flash: tail, print, strip: 1 };
    }

    if (t < PRINT_END + PRESENT) return { ...rest, phase: "ready", taken: SHOTS, print: 1, strip: 1 };

    const gone = (t - PRINT_END - PRESENT) / TAKE;
    return { ...rest, phase: "taken", taken: SHOTS, print: 1, strip: 1 - gone };
}

/** Papel fuera de la impresora, 0..1: arranca tras un momento y sale con un avance suave. */
export function feedOf(print: number): number {
    const start = 0.12;
    if (print <= start) return 0;
    const x = Math.min(1, (print - start) / (1 - start));
    return x * x * (3 - 2 * x);
}

/** Lectura corta y verdadera para la esquina de la tarjeta. */
export function readoutOf(s: BoothState): string {
    switch (s.phase) {
        case "idle":
            return "lista · presiona el botón";
        case "countdown":
            return `toma ${s.shot} de ${SHOTS} · ${s.count}…`;
        case "flash":
            return `flash · toma ${s.shot} de ${SHOTS}`;
        case "printing":
            return "imprimiendo la tira";
        case "ready":
        case "taken":
            return `tira lista · ${SHOTS} fotos`;
    }
}
