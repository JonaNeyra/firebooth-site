import type { ReactNode } from "react";
import Head from "next/head";
import AmbientBackground from "@/components/AmbientBackground";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { site } from "@/lib/site";

type Props = {
    title?: string;
    description?: string;
    children: ReactNode;
};

export default function Layout({ title, description = site.description, children }: Props) {
    const fullTitle = title ? `${title} · ${site.name}` : `${site.name} · ${site.tagline}`;

    return (
        <>
            <Head>
                <title>{fullTitle}</title>
                <meta name="description" content={description} />
                <meta property="og:title" content={fullTitle} />
                <meta property="og:description" content={description} />
                <meta property="og:type" content="website" />
                <meta property="og:locale" content="es_MX" />
            </Head>

            <a
                href="#contenido"
                className="fixed left-4 top-3 z-skip -translate-y-20 rounded-full bg-coral px-4 py-2 text-sm font-medium text-ink-950 transition-transform focus:translate-y-0"
            >
                Saltar al contenido
            </a>

            <AmbientBackground />
            <Header />
            <main id="contenido" tabIndex={-1} className="outline-none">
                {children}
            </main>
            <Footer />
        </>
    );
}
