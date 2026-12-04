/**
 * Fondo ambiental ligero (solo CSS): halos de luz cálidos que derivan lentamente
 * y una capa de grano. Reemplaza al canvas 3D a pantalla completa.
 */
export default function AmbientBackground() {
    return (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-bg overflow-hidden bg-ink-950">
            <div className="absolute -left-[20%] -top-[25%] h-[70vmax] w-[70vmax] animate-drift rounded-full bg-[radial-gradient(closest-side,rgba(255,132,124,0.16),transparent)]" />
            <div
                className="absolute -bottom-[30%] -right-[20%] h-[65vmax] w-[65vmax] animate-drift rounded-full bg-[radial-gradient(closest-side,rgba(254,206,168,0.09),transparent)]"
                style={{ animationDelay: "-11s" }}
            />
            <div className="grain absolute inset-0 opacity-[0.06] mix-blend-overlay" />
        </div>
    );
}
