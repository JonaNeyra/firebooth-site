import { PiArrowUpRight } from "react-icons/pi";
import Layout from "@/components/Layout";
import { useReveal } from "@/hooks/useReveal";
import { site, socials } from "@/lib/site";

const checklist = ["Fecha del evento", "Ciudad o salón", "Número aproximado de invitados", "Tipo de evento"];

export default function Contact() {
    useReveal();

    return (
        <Layout title="Contacto" description="Escríbenos por Instagram, Facebook o TikTok para cotizar tu cabina fotográfica.">
            <section className="container-page grid gap-14 pt-10 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 lg:pt-20">
                <div className="rise">
                    <p className="eyebrow">
                        <span className="h-px w-8 bg-coral" />
                        Contacto
                    </p>
                    <h1 className="display mt-6 text-[3.2rem] sm:text-7xl">
                        Hablemos de <em className="text-peach">tu evento.</em>
                    </h1>
                    <p className="lede mt-6">
                        Respondemos por mensaje directo. Para darte disponibilidad y precio exacto, cuéntanos:
                    </p>
                    <ul className="mt-8 grid max-w-md gap-3 sm:grid-cols-2">
                        {checklist.map((item, i) => (
                            <li key={item} className="flex items-baseline gap-3 text-cream-muted">
                                <span className="text-xs tabular-nums text-coral">0{i + 1}</span>
                                {item}
                            </li>
                        ))}
                    </ul>
                    <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-10">
                        Enviar mensaje por Instagram
                        <PiArrowUpRight className="h-4 w-4" />
                    </a>
                </div>

                <ul className="flex flex-col gap-3 self-center">
                    {socials.map(({ label, handle, href, icon: Icon }, i) => (
                        <li key={label} className="reveal" style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}>
                            <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="surface group flex items-center gap-5 p-5 transition-[transform,background-color] duration-300 ease-spring hover:-translate-y-0.5 hover:bg-ink-800/80 sm:p-6"
                            >
                                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-coral/[0.12] text-coral transition-colors group-hover:bg-coral group-hover:text-ink-950">
                                    <Icon className="h-7 w-7" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-lg font-medium text-cream">{label}</span>
                                    <span className="block truncate text-sm text-cream-muted">{handle}</span>
                                </span>
                                <PiArrowUpRight className="h-5 w-5 shrink-0 text-cream-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cream" />
                            </a>
                        </li>
                    ))}
                </ul>
            </section>
        </Layout>
    );
}
