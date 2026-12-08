import Image from "next/image";
import Link from "next/link";
import { navLinks, site, socials } from "@/lib/site";

export default function Footer() {
    return (
        <footer className="mt-24 border-t border-cream/[0.07] sm:mt-32">
            <div className="container-page grid gap-12 py-14 sm:grid-cols-[1.4fr_1fr_1fr] sm:py-16">
                <div>
                    <Image
                        src="/brand/firebooth-isologo-oscuro.svg"
                        alt="FireBooth"
                        width={362}
                        height={306}
                        unoptimized
                        className="h-32 w-auto"
                    />
                    <p className="mt-3 max-w-xs text-sm leading-relaxed text-cream-muted">{site.description}</p>
                </div>

                <nav aria-label="Pie de página">
                    <p className="text-xs uppercase tracking-[0.18em] text-cream-faint">Sitio</p>
                    <ul className="mt-4 space-y-2.5 text-sm">
                        {navLinks.map(({ href, label }) => (
                            <li key={href}>
                                <Link href={href} className="link-underline text-cream-muted hover:text-cream">
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-cream-faint">Síguenos</p>
                    <ul className="mt-4 space-y-2.5 text-sm">
                        {socials.map(({ label, href, icon: Icon }) => (
                            <li key={label}>
                                <a
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group inline-flex items-center gap-2 text-cream-muted hover:text-cream"
                                >
                                    <Icon className="h-4 w-4 text-cream-faint transition-colors group-hover:text-coral" />
                                    <span className="link-underline">{label}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <div className="container-page flex flex-col gap-2 border-t border-cream/[0.07] py-6 text-xs text-cream-faint sm:flex-row sm:justify-between">
                <p>© {new Date().getFullYear()} FireBooth. Todos los derechos reservados.</p>
                <p>Hecho para capturar momentos.</p>
            </div>
        </footer>
    );
}
