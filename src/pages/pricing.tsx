import { PiArrowUpRight, PiCheck, PiPlus, PiUsersThree } from "react-icons/pi";
import Layout from "@/components/Layout";
import { useReveal } from "@/hooks/useReveal";
import { extras, formatPrice, included, packages, site } from "@/lib/site";

const bestPerHour = Math.min(...packages.map((p) => p.price / p.hours));

export default function Pricing() {
    useReveal();

    return (
        <Layout
            title="Paquetes y precios"
            description="Paquetes de cabina fotográfica de 1 a 5 horas con fotos ilimitadas, fotos impresas en el evento y 2 personas de staff."
        >
            <section className="container-page pb-10 pt-10 sm:pt-16 lg:pt-20">
                <div className="rise max-w-3xl">
                    <p className="eyebrow">
                        <span className="h-px w-8 bg-coral" />
                        Paquetes
                    </p>
                    <h1 className="display mt-6 text-[3.2rem] sm:text-7xl">
                        Elige cuántas horas <em className="text-peach">quieres de fiesta.</em>
                    </h1>
                    <p className="lede mt-6">
                        Todos los paquetes incluyen lo mismo; solo cambia el tiempo. Te sugerimos las horas según el
                        número de invitados.
                    </p>
                </div>
            </section>

            <section aria-label="Precios por duración" className="container-page grid gap-10 py-10 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
                {/* Lista de paquetes */}
                <ol className="reveal surface divide-y divide-cream/[0.07] self-start overflow-hidden">
                    {packages.map(({ hours, price, guests }) => {
                        const perHour = price / hours;
                        const isBest = perHour === bestPerHour;
                        return (
                            <li
                                key={hours}
                                className={`group grid grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center sm:grid-cols-[7rem_minmax(0,1fr)_auto] gap-x-4 gap-y-1 px-5 py-6 transition-colors duration-300 hover:bg-cream/[0.03] sm:gap-x-8 sm:px-8 sm:py-7 ${
                                    isBest ? "bg-coral/[0.06]" : ""
                                }`}
                            >
                                <p className="row-span-2 font-display text-5xl leading-none tabular-nums text-cream sm:text-7xl">
                                    {hours}
                                    <span className="ml-0.5 align-top font-sans text-xs text-cream-faint sm:ml-1 sm:text-sm">
                                        <span className="sm:hidden">h</span>
                                        <span className="hidden sm:inline">{hours === 1 ? "hora" : "horas"}</span>
                                    </span>
                                </p>
                                <p className="flex items-center gap-1.5 text-[0.8rem] text-cream-muted sm:text-sm">
                                    <PiUsersThree className="h-4 w-4 shrink-0 text-cream-faint" />
                                    <span><span className="whitespace-nowrap">{guests}</span> invitados</span>
                                </p>
                                <p className="row-span-2 text-right font-display text-[2rem] tabular-nums text-cream sm:text-5xl">
                                    {formatPrice(price)}
                                </p>
                                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums text-cream-faint">
                                    {formatPrice(Math.round(perHour))} por hora
                                    {isBest && (
                                        <span className="whitespace-nowrap rounded-md bg-coral px-1.5 py-0.5 font-medium text-ink-950">
                                            Mejor precio por hora
                                        </span>
                                    )}
                                </p>
                            </li>
                        );
                    })}
                </ol>

                {/* Qué incluye + extras */}
                <aside className="flex flex-col gap-5">
                    <div className="reveal surface p-7 sm:p-9" style={{ "--reveal-delay": "100ms" } as React.CSSProperties}>
                        <h2 className="font-display text-3xl text-cream">Todos los paquetes incluyen</h2>
                        <ul className="mt-6 space-y-3.5">
                            {included.map((item) => (
                                <li key={item} className="flex gap-3 text-[0.95rem] leading-snug text-cream-muted">
                                    <PiCheck className="mt-0.5 h-5 w-5 shrink-0 text-coral" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="reveal rounded-3xl p-7 border border-dashed border-cream/15 sm:p-9" style={{ "--reveal-delay": "180ms" } as React.CSSProperties}>
                        <h2 className="font-display text-3xl text-cream">¿Quieres algo más?</h2>
                        <p className="mt-2 text-sm text-cream-muted">Pregúntanos y lo agregamos a tu paquete.</p>
                        <ul className="mt-5 space-y-3">
                            {extras.map((item) => (
                                <li key={item} className="flex gap-3 text-[0.95rem] text-cream-muted">
                                    <PiPlus className="mt-0.5 h-5 w-5 shrink-0 text-peach" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <a
                        href={site.bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="reveal btn-primary w-full py-4 text-base"
                    >
                        Cotizar mi evento
                        <PiArrowUpRight className="h-4 w-4" />
                    </a>
                </aside>
            </section>
        </Layout>
    );
}
