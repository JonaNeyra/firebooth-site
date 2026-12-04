import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import { Experience } from "./Experience";

/** Esqueleto con la forma de la escena mientras cargan modelos y texturas. */
function LoadingOverlay() {
    const { active, progress } = useProgress();
    const done = !active && progress >= 100;

    return (
        <div
            aria-hidden={done}
            className={`absolute inset-0 grid place-items-center overflow-hidden rounded-[1.25rem] bg-ink-800 transition-opacity duration-700 ${
                done ? "pointer-events-none opacity-0" : "opacity-100"
            }`}
        >
            <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-cream/[0.06] to-transparent" />
            <div className="relative flex flex-col items-center gap-3 text-cream-muted">
                <div className="h-1 w-32 overflow-hidden rounded-full bg-cream/10">
                    <div
                        className="h-full rounded-full bg-coral transition-[width] duration-300"
                        style={{ width: `${Math.round(progress)}%` }}
                    />
                </div>
                <span role="status" className="text-xs tabular-nums tracking-wide">
                    Montando la cabina… {Math.round(progress)}%
                </span>
            </div>
        </div>
    );
}

export default function Material() {
    return (
        <div className="absolute inset-0">
            <Canvas
                shadows
                dpr={[1, 1.75]}
                camera={{ position: [0, 10, 35], fov: 40 }}
                className="!h-full !w-full rounded-[1.25rem]"
                aria-label="Escena 3D animada de la cabina fotográfica con invitados bailando"
            >
                <color attach="background" args={["#2c373c"]} />
                <Suspense fallback={null}>
                    <Experience />
                </Suspense>
            </Canvas>
            <LoadingOverlay />
        </div>
    );
}
