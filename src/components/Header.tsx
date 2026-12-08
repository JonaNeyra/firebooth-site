import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import Image from "next/image";
import { PiList, PiX } from "react-icons/pi";
import { navLinks, site, socials } from "@/lib/site";

export default function Header() {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const { pathname } = useRouter();

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 12);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Cierra el menú al navegar y bloquea el scroll mientras está abierto
    useEffect(() => setIsOpen(false), [pathname]);
    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "";
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isOpen]);

    // Arriba de la página el isologo luce grande; al bajar (o con el menú abierto) se compacta
    const compact = scrolled || isOpen;

    return (
        <header
            className={`sticky top-0 z-header transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
                scrolled || isOpen
                    ? "bg-ink-950/75 shadow-[inset_0_-1px_0_rgba(246,239,232,0.07)] backdrop-blur-xl"
                    : "bg-transparent"
            }`}
        >
            <div
                className={`container-page flex items-center justify-between transition-[height] duration-300 ${
                    compact ? "h-16 sm:h-20" : "h-24 sm:h-28"
                }`}
            >
                <Link
                    href="/"
                    className="group flex items-center transition-opacity duration-300 hover:opacity-80"
                    aria-label="FireBooth, inicio"
                >
                    <Image
                        src="/brand/firebooth-isologo-oscuro.svg"
                        alt="FireBooth"
                        width={362}
                        height={306}
                        priority
                        unoptimized
                        className={`w-auto transition-[height] duration-300 ${
                            compact ? "h-14 sm:h-[4.5rem]" : "h-20 sm:h-24"
                        }`}
                    />
                </Link>

                <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
                    {navLinks.map(({ href, label }) => {
                        const active = pathname === href;
                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-current={active ? "page" : undefined}
                                className={`rounded-full px-4 py-2 text-sm transition-colors duration-200 ${
                                    active ? "bg-cream/[0.08] text-cream" : "text-cream-muted hover:text-cream"
                                }`}
                            >
                                {label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="hidden items-center gap-4 md:flex">
                    <ul className="flex items-center gap-1">
                        {socials.map(({ label, href, icon: Icon }) => (
                            <li key={label}>
                                <a
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={label}
                                    className="grid h-9 w-9 place-items-center rounded-full text-cream-muted transition-colors hover:bg-cream/[0.06] hover:text-cream"
                                >
                                    <Icon className="h-[18px] w-[18px]" />
                                </a>
                            </li>
                        ))}
                    </ul>
                    <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn-primary px-5 py-2.5">
                        Reservar fecha
                    </a>
                </div>

                <button
                    type="button"
                    className="grid h-11 w-11 place-items-center rounded-full text-cream ring-1 ring-inset ring-cream/15 md:hidden"
                    onClick={() => setIsOpen((v) => !v)}
                    aria-expanded={isOpen}
                    aria-controls="mobile-menu"
                    aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
                >
                    {isOpen ? <PiX className="h-5 w-5" /> : <PiList className="h-5 w-5" />}
                </button>
            </div>

            {/* Menú móvil */}
            <div
                id="mobile-menu"
                hidden={!isOpen}
                className="z-menu h-[calc(100dvh-4rem)] overflow-y-auto border-t border-cream/[0.07] bg-ink-950/95 backdrop-blur-xl md:hidden"
            >
                <nav aria-label="Móvil" className="container-page flex flex-col py-6">
                    {navLinks.map(({ href, label }, i) => {
                        const active = pathname === href;
                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-current={active ? "page" : undefined}
                                className="flex items-baseline justify-between border-b border-cream/[0.07] py-5"
                            >
                                <span className={`font-display text-4xl ${active ? "text-coral" : "text-cream"}`}>
                                    {label}
                                </span>
                                <span className="text-xs tabular-nums text-cream-faint">0{i + 1}</span>
                            </Link>
                        );
                    })}
                    <a
                        href={site.bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary mt-8 w-full py-4 text-base"
                    >
                        Reservar fecha por Instagram
                    </a>
                    <ul className="mt-8 flex gap-2">
                        {socials.map(({ label, href, icon: Icon }) => (
                            <li key={label}>
                                <a
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={label}
                                    className="grid h-11 w-11 place-items-center rounded-full text-cream ring-1 ring-inset ring-cream/15"
                                >
                                    <Icon className="h-5 w-5" />
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </header>
    );
}
