import { dotsSvg, iso, lineSvg, planOutline, slabOf, solidSvg, type Projection } from "@/components/iso/iso-kit";
import { FRAME, STRIP } from "./layout.mjs";

const SHOTS = 3;

/**
 * La tira de tres fotos con `share` (0..1) de su largo fuera de la impresora.
 * Se reconstruye por cuadro porque cambia de largo; la parte dentro de la
 * impresora no existe. Las tomas van pegadas al borde que sale primero.
 */
export function stripSvg(share: number, P: Projection): string {
    const out = share * STRIP.len;
    if (out < 0.3) return "";
    const y0 = STRIP.from;
    const lead = y0 + out;
    const z = STRIP.z + STRIP.h;
    const parts = [solidSvg(slabOf({ x: STRIP.x, y: y0, w: STRIP.w, d: out, r: 0.4 }, STRIP.z, STRIP.h, P, 2), { tone: "hi", crease: "none", className: "booth-paper" })];

    const frames: string[] = [];
    const heads: [number, number][] = [];
    const cx = STRIP.x + STRIP.w / 2;
    for (let i = 0; i < SHOTS; i++) {
        const far = lead - FRAME.lead - i * (FRAME.len + FRAME.gap);
        const near = far - FRAME.len;
        const a = Math.max(near, y0 + 0.5);
        if (far - a < 0.6) continue;
        frames.push(planOutline({ x: STRIP.x + FRAME.inset, y: a, w: STRIP.w - FRAME.inset * 2, d: far - a, r: 0.3 }, z, P, 2));
        // Dos invitados por foto, cuando la toma ya salió completa
        if (a === near) heads.push([cx - 2.3, near + FRAME.len * 0.55], [cx + 2.3, near + FRAME.len * 0.5]);
    }
    if (frames.length) parts.push(`<path class="booth-photo" d="${frames.join("")}"/>`, lineSvg(frames.join(""), { tone: "lo" }));
    if (heads.length) parts.push(dotsSvg(heads.map(([x, y]) => iso([x, y, z], P)), { size: 0.9, tone: "hi" }));
    return parts.join("");
}
