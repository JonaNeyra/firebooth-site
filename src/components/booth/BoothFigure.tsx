import { useEffect, useMemo, useRef } from "react";
import { plateHtml, translateAlong } from "@/components/iso/iso-kit";
import { BOOTH_P, BOOTH_SVG } from "./art.generated";
import { BUTTON_TRAVEL } from "./layout.mjs";
import { SESSION, feedOf, readoutOf, stateAt, type Phase } from "./model";
import { stripSvg } from "./strip";

const P = BOOTH_P as unknown as Parameters<typeof translateAlong>[0];
const TOUR_WAIT = 2.2; // s en reposo antes de que la cabina se demuestre sola
const RESUME = 9; // s tras la última interacción para volver al recorrido

const SPOKEN: Partial<Record<Phase, string>> = {
    countdown: "Cuenta regresiva",
    printing: "Imprimiendo la tira",
    ready: "Tira lista: tres fotos",
    idle: "Cabina lista",
};

export default function BoothFigure() {
    const root = useRef<HTMLDivElement>(null);

    const html = useMemo(
        () =>
            plateHtml({
                fig: "Fig 1",
                title: "La cabina",
                hint: "Presiona el botón",
                readout: readoutOf(stateAt(-1)),
                keys: [
                    { mark: "lit", label: "El botón: inicia una sesión de 3 tomas" },
                    { mark: "raised", label: "La impresora: va aparte, sobre su propia mesa" },
                ],
                caption:
                    "Una cabina inflable del tamaño de un cuarto: adentro, la cámara con pantalla toma tres fotos, cada una con cuenta 3, 2, 1 y flash. La tira sale por una impresora independiente, fuera de la cabina de cámara, sobre su propia mesa.",
                body: `<div class="iso-stage booth-stage" tabindex="0" role="button" aria-label="Cabina fotográfica. Presiona Enter o haz clic para iniciar una sesión de tres fotos.">${BOOTH_SVG}<span class="sr-only" role="status" aria-live="polite" data-status></span></div>`,
            }),
        [],
    );

    useEffect(() => {
        const host = root.current;
        if (!host) return;
        const stage = host.querySelector<HTMLElement>(".booth-stage")!;
        const svg = stage.querySelector("svg")!;
        const q = <T extends Element>(name: string) => svg.querySelector<T>(`[data-part="${name}"]`)!;
        const parts = {
            cap: q<SVGGElement>("cap"),
            strip: q<SVGGElement>("strip"),
            digit: q<SVGTextElement>("digit"),
            live: q<SVGGElement>("live-view"),
            printing: q<SVGGElement>("printing"),
            status: q<SVGTextElement>("status"),
            screenFlash: q<SVGPathElement>("screen-flash"),
            glows: ["led-glow", "flash-0", "flash-1"].map((n) => q<SVGPathElement>(n)),
            pool: q<SVGPathElement>("pool"),
            led: q<SVGGElement>("led"),
            printerLed: q<SVGElement>("printer-led"),
            dots: Array.from(svg.querySelectorAll<SVGCircleElement>("[data-dot]")),
        };
        const readout = host.querySelector<HTMLElement>("[data-readout]")!;
        const spoken = stage.querySelector<HTMLElement>("[data-status]")!;
        const still = matchMedia("(prefers-reduced-motion: reduce)");

        let t = -1;
        let idle = 0;
        let pressFor = 0;
        const cap = { at: 0, rate: 0 };
        let touring = !still.matches;
        let resumeTimer = 0;
        let visible = false;
        let frame = 0;
        let last = 0;
        let lastStrip = "";
        let lastPhase: Phase | "" = "";

        const set = (el: Element, name: string, value: string) => {
            if (el.getAttribute(name) !== value) el.setAttribute(name, value);
        };
        const fade = (el: Element, value: number) => set(el, "style", `opacity:${value.toFixed(3)}`);

        function draw() {
            const s = stateAt(t);
            const calm = still.matches;
            const flash = calm ? s.flash * 0.35 : s.flash;

            fade(parts.digit, s.phase === "countdown" ? 1 : 0);
            if (s.phase === "countdown" && parts.digit.textContent !== String(s.count)) parts.digit.textContent = String(s.count);
            fade(parts.live, s.phase === "idle" || s.phase === "countdown" ? 1 : s.phase === "flash" ? 0.6 : 0);
            const printing = s.phase === "printing" || s.phase === "ready" || s.phase === "taken";
            fade(parts.printing, printing ? 1 : 0);
            const status = s.phase === "printing" ? "IMPRIMIENDO" : "LISTO";
            if (parts.status.textContent !== status) parts.status.textContent = status;
            parts.dots.forEach((dot, i) => (i < s.taken ? dot.setAttribute("data-on", "") : dot.removeAttribute("data-on")));

            fade(parts.screenFlash, flash * 0.85);
            parts.glows.forEach((g) => fade(g, flash));
            fade(parts.pool, flash * 0.5);
            fade(parts.led, t >= 0 ? 0.45 + 0.55 * Math.abs(Math.sin(t * Math.PI)) : 1);
            fade(parts.printerLed, s.phase === "printing" ? 0.35 + 0.65 * Math.abs(Math.sin(t * Math.PI * 1.5)) : 1);

            const share = s.phase === "printing" ? feedOf(s.print) : s.strip > 0 ? 1 : 0;
            const key = share.toFixed(3);
            if (key !== lastStrip) {
                parts.strip.innerHTML = stripSvg(share, P);
                lastStrip = key;
            }
            fade(parts.strip, s.phase === "taken" ? s.strip : 1);

            set(parts.cap, "transform", translateAlong(P, [0, 0, -cap.at]));

            const text = readoutOf(s);
            if (readout.textContent !== text) readout.textContent = text;
            if (s.phase !== lastPhase) {
                const say = SPOKEN[s.phase];
                if (say) spoken.textContent = say;
                lastPhase = s.phase;
            }
        }

        function press(byUser: boolean) {
            pressFor = 0.2;
            if (t < 0) t = 0;
            if (byUser) {
                touring = false;
                clearTimeout(resumeTimer);
                resumeTimer = window.setTimeout(() => {
                    touring = !still.matches;
                    idle = 0;
                    run();
                }, (SESSION + RESUME) * 1000);
            }
            run();
        }

        function tick(now: number) {
            const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
            last = now;
            if (t >= 0) {
                t += dt;
                if (t >= SESSION) {
                    t = -1;
                    idle = 0;
                }
            } else {
                idle += dt;
                if (touring && idle > TOUR_WAIT) press(false);
            }
            pressFor -= dt;
            const target = pressFor > 0 ? BUTTON_TRAVEL : 0;
            if (still.matches) {
                cap.at = target;
                cap.rate = 0;
            } else {
                for (let i = 0; i < 4; i++) {
                    cap.rate += ((target - cap.at) * 900 - cap.rate * 38) * (dt / 4);
                    cap.at += cap.rate * (dt / 4);
                }
                if (Math.abs(target - cap.at) < 5e-4 && Math.abs(cap.rate) < 5e-4) {
                    cap.at = target;
                    cap.rate = 0;
                }
            }
            draw();
            const busy = t >= 0 || touring || cap.rate !== 0 || cap.at !== target;
            frame = visible && busy ? requestAnimationFrame(tick) : 0;
        }

        function run() {
            if (!frame && visible) {
                last = 0;
                frame = requestAnimationFrame(tick);
            }
        }

        const onClick = () => press(true);
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                press(true);
            }
        };
        stage.addEventListener("click", onClick);
        stage.addEventListener("keydown", onKey);
        const io = new IntersectionObserver(
            (entries) => {
                visible = entries[entries.length - 1].isIntersecting;
                if (visible) run();
            },
            { rootMargin: "120px 0px" },
        );
        io.observe(stage);
        draw();

        return () => {
            io.disconnect();
            cancelAnimationFrame(frame);
            clearTimeout(resumeTimer);
            stage.removeEventListener("click", onClick);
            stage.removeEventListener("keydown", onKey);
        };
    }, []);

    return <div ref={root} className="iso booth" data-theme="dark" dangerouslySetInnerHTML={{ __html: html }} />;
}
