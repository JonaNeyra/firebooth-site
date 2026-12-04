import dynamic from "next/dynamic";
import Link from "next/link";
import {
    PiArrowRight,
    PiArrowUpRight,
    PiCalendarCheck,
    PiChatCircleDots,
    PiImages,
    PiMaskHappy,
    PiPrinter,
    PiSparkle,
} from "react-icons/pi";
import Layout from "@/components/Layout";
import InstagramPreview from "@/components/InstagramPreview";
import { useReveal } from "@/hooks/useReveal";
import { packages, formatPrice, site, socials } from "@/lib/site";

// La escena 3D solo existe en el navegador; mientras llega, un esqueleto con su forma.
const Material = dynamic(() => import("@/components/Material"), {
    ssr: false,
    loading: () => <div className="h-full w-full animate-pulse rounded-[1.25rem] bg-ink-800" />,
});

// Figura isométrica de la cabina: su geometría pesa ~115 KB, así que se carga aparte.
const BoothFigure = dynamic(() => import("@/components/booth/BoothFigure"), {
    ssr: false,
    loading: () => <div className="aspect-[680/600] w-full animate-pulse rounded-[28px] bg-ink-900" />,
});

const features = [
    {
        icon: PiPrinter,
        title: "Fotos impresas en el evento",
        body: "Tus invitados posan, la cabina toma tres fotos y la tira sale de nuestra impresora para que se la lleven a casa.",
    },
    {
        icon: PiSparkle,
        title: "Diseño a la medida de tu evento",
        body: "Tu logo, nombres o fecha en cada foto, con el fondo que combine con tu decoración.",
    },
    {
        icon: PiMaskHappy,
        title: "Accesorios para todos",
        body: "Lentes, pelucas, sombreros, estolas, máscaras y mucho más para soltar a cualquiera.",
    },
    {
        icon: PiImages,
        title: "Todas las fotos en digital",
        body: "Después del evento te entregamos la galería completa para compartir y guardar.",
    },
];

const steps = [
    {
        icon: PiChatCircleDots,
        title: "Escríbenos",
        body: "Mándanos fecha, lugar y número de invitados por Instagram o Facebook.",
    },
    {
        icon: PiCalendarCheck,
        title: "Elige tu paquete",
        body: "Te recomendamos las horas ideales y apartamos tu fecha.",
    },
    {
        icon: PiSparkle,
        title: "Disfruta tu evento",
        body: "Llegamos, montamos la cabina y nuestro staff se encarga de todo.",
    },
];

const startingPrice = Math.min(...packages.map((p) => p.price));

export default function Home() {
    useReveal();

    return (
        <Layout>
            {/* Hero */}
            <section className="container-page grid items-center gap-14 pb-20 pt-10 sm:pt-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10 lg:pb-28 lg:pt-20">
                <div className="rise">
                    <p className="eyebrow">
                        <span className="h-px w-8 bg-coral" />
                        {site.tagline}
                    </p>
                    <h1 className="display mt-6 text-[3.4rem] sm:text-7xl lg:text-[5.75rem]">
                        Fotos que <em className="fire-ink">encienden</em> tu fiesta.
                    </h1>
                    <p className="lede mt-7">
                        Fotos impresas en tu evento, accesorios para todos y tu logo en cada foto. Llevamos la cabina, el
                        staff y la diversión a tu boda, XV años o fiesta.
                    </p>
                    <div className="mt-10 flex flex-wrap items-center gap-3">
                        <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                            Cotiza tu fecha
                            <PiArrowUpRight className="h-4 w-4" />
                        </a>
                        <Link href="/pricing" className="btn-ghost">
                            Ver paquetes
                        </Link>
                    </div>
                    <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-cream/[0.08] pt-6">
                        <div>
                            <dt className="text-xs text-cream-faint">Desde</dt>
                            <dd className="mt-1 font-display text-2xl tabular-nums text-cream sm:text-3xl">
                                {formatPrice(startingPrice)}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-cream-faint">Fotos</dt>
                            <dd className="mt-1 font-display text-2xl text-cream sm:text-3xl">Ilimitadas</dd>
                        </div>
                        <div>
                            <dt className="text-xs text-cream-faint">Atención</dt>
                            <dd className="mt-1 font-display text-2xl tabular-nums text-cream sm:text-3xl">2 staff</dd>
                        </div>
                    </dl>
                </div>

                {/* Escena 3D enmarcada como tira de fotos */}
                <div className="rise relative mx-auto w-full max-w-md lg:max-w-none" style={{ animationDelay: "150ms" }}>
                    <div className="photo-strip rotate-[1.5deg] transition-transform duration-500 ease-spring hover:rotate-0">
                        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.25rem] sm:aspect-square">
                            <Material />
                        </div>
                        <p className="absolute inset-x-0 bottom-3.5 text-center font-display text-xl italic text-ink-900 sm:bottom-4">
                            firebooth — arrastra para girar
                        </p>
                    </div>
                    <div
                        aria-hidden
                        className="absolute -bottom-6 -left-6 -z-10 h-40 w-40 rounded-full bg-coral/30 blur-3xl"
                    />
                </div>
            </section>

            {/* Qué incluye */}
            <section aria-labelledby="features-title" className="container-page py-16 sm:py-24">
                <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
                    <div className="reveal lg:sticky lg:top-32 lg:self-start">
                        <p className="eyebrow">La experiencia</p>
                        <h2 id="features-title" className="display mt-5 text-5xl sm:text-6xl">
                            Todo lo que necesitas para que nadie se quede sin foto.
                        </h2>
                        <p className="lede mt-6">
                            Desde bodas hasta fiestas de empresa. Tú te encargas de celebrar; nosotros, de que quede
                            el recuerdo.
                        </p>
                    </div>

                    <ul className="grid gap-4 sm:grid-cols-2">
                        {features.map(({ icon: Icon, title, body }, i) => (
                            <li
                                key={title}
                                className={`reveal surface group p-7 transition-transform duration-500 ease-spring hover:-translate-y-1 sm:p-8 ${
                                    i % 2 === 1 ? "sm:translate-y-12 sm:hover:translate-y-11" : ""
                                }`}
                                style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties}
                            >
                                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-coral/[0.12] text-coral transition-colors group-hover:bg-coral group-hover:text-ink-950">
                                    <Icon className="h-6 w-6" />
                                </span>
                                <h3 className="mt-8 text-xl font-medium text-cream">{title}</h3>
                                <p className="mt-2.5 text-[0.95rem] leading-relaxed text-cream-muted">{body}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* La cabina, por dentro */}
            <section aria-labelledby="booth-title" className="container-page py-16 sm:py-24">
                <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
                    <div className="reveal">
                        <p className="eyebrow">Así funciona</p>
                        <h2 id="booth-title" className="display mt-5 text-5xl sm:text-6xl">
                            Presiona el botón. <em className="text-peach">Nosotros hacemos el resto.</em>
                        </h2>
                        <p className="lede mt-6">
                            Una cabina inflable del tamaño de un cuarto. Adentro, tres tomas con cuenta regresiva y flash;
                            la tira sale por una impresora aparte. Pruébalo: haz clic en la cabina.
                        </p>
                        <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-cream/[0.08] pt-6">
                            <div>
                                <dt className="text-xs text-cream-faint">Tomas</dt>
                                <dd className="mt-1 font-display text-3xl tabular-nums text-cream">3</dd>
                            </div>
                            <div>
                                <dt className="text-xs text-cream-faint">Cabina</dt>
                                <dd className="mt-1 font-display text-3xl text-cream">Inflable</dd>
                            </div>
                            <div>
                                <dt className="text-xs text-cream-faint">Impresora</dt>
                                <dd className="mt-1 font-display text-3xl text-cream">Aparte</dd>
                            </div>
                        </dl>
                    </div>
                    <div className="reveal" style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
                        <BoothFigure />
                    </div>
                </div>
            </section>

            {/* Cómo reservar */}
            <section aria-labelledby="steps-title" className="container-page py-16 sm:py-24">
                <div className="reveal flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                    <div>
                        <p className="eyebrow">Reservar es fácil</p>
                        <h2 id="steps-title" className="display mt-5 text-5xl sm:text-6xl">
                            Tres pasos y listo.
                        </h2>
                    </div>
                    <Link href="/pricing" className="group inline-flex items-center gap-2 text-sm text-cream-muted hover:text-cream">
                        <span className="link-underline">Consulta los paquetes</span>
                        <PiArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>
                <ol className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-cream/[0.07] sm:grid-cols-3">
                    {steps.map(({ icon: Icon, title, body }, i) => (
                        <li
                            key={title}
                            className="reveal relative bg-ink-950/90 p-8 sm:p-10"
                            style={{ "--reveal-delay": `${i * 100}ms` } as React.CSSProperties}
                        >
                            <span className="font-display text-7xl leading-none text-cream/[0.08] tabular-nums">
                                0{i + 1}
                            </span>
                            <Icon className="absolute right-8 top-9 h-6 w-6 text-coral sm:right-10 sm:top-11" />
                            <h3 className="mt-6 text-xl font-medium text-cream">{title}</h3>
                            <p className="mt-2 text-[0.95rem] leading-relaxed text-cream-muted">{body}</p>
                        </li>
                    ))}
                </ol>
            </section>

            {/* Instagram */}
            <section aria-labelledby="ig-title" className="container-page py-16 sm:py-24">
                <div className="reveal flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                    <div>
                        <p className="eyebrow">Momentos recientes</p>
                        <h2 id="ig-title" className="display mt-5 text-5xl sm:text-6xl">
                            Así se ven <em className="text-peach">nuestros eventos.</em>
                        </h2>
                    </div>
                    <a
                        href={socials[0].href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-2 text-sm text-cream-muted hover:text-cream"
                    >
                        <span className="link-underline">{socials[0].handle}</span>
                        <PiArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                </div>
                <div className="reveal surface mt-12 overflow-hidden p-3 sm:p-5">
                    <InstagramPreview />
                </div>
            </section>

            {/* CTA final */}
            <section className="container-page py-16 sm:py-24">
                <div className="reveal relative overflow-hidden rounded-[2rem] bg-coral px-8 py-16 text-ink-950 sm:px-16 sm:py-20">
                    <div aria-hidden className="grain absolute inset-0 opacity-20 mix-blend-multiply" />
                    <div
                        aria-hidden
                        className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-peach/60 blur-3xl"
                    />
                    <div className="relative grid items-end gap-10 lg:grid-cols-[1.4fr_1fr]">
                        <h2 className="font-display text-5xl leading-[0.95] tracking-[-0.02em] sm:text-7xl">
                            ¿Ya tienes fecha? <em>Apártala hoy.</em>
                        </h2>
                        <div className="lg:justify-self-end">
                            <p className="max-w-sm text-base leading-relaxed text-ink-900/80">
                                Las fechas de temporada se llenan rápido. Escríbenos y te respondemos con disponibilidad y
                                cotización.
                            </p>
                            <a
                                href={site.bookingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn mt-6 bg-ink-950 text-cream hover:-translate-y-0.5 hover:bg-ink-800"
                            >
                                Escribir por Instagram
                                <PiArrowUpRight className="h-4 w-4" />
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </Layout>
    );
}
