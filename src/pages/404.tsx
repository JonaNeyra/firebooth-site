import Link from "next/link";
import Layout from "@/components/Layout";

export default function NotFound() {
    return (
        <Layout title="Página no encontrada">
            <section className="container-page flex min-h-[60dvh] flex-col items-start justify-center py-20">
                <p className="eyebrow">Error 404</p>
                <h1 className="display mt-6 text-6xl sm:text-8xl">
                    Esta foto <em className="text-peach">salió movida.</em>
                </h1>
                <p className="lede mt-6">La página que buscas no existe o cambió de lugar.</p>
                <div className="mt-10 flex flex-wrap gap-3">
                    <Link href="/" className="btn-primary">
                        Volver al inicio
                    </Link>
                    <Link href="/pricing" className="btn-ghost">
                        Ver paquetes
                    </Link>
                </div>
            </section>
        </Layout>
    );
}
