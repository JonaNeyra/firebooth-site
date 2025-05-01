import Head from "next/head";
import LiquidBackground from "@/components/LiquidBackground";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Material from "@/components/Material";

export default function Pricing() {
    return (
        <>
            <Head>
                <title>Tarifas | Photobooth</title>
            </Head>
            <LiquidBackground />
            <Header/>
            <main className="grid grid-cols-1 sm:grid-cols-2 gap-5 px-4 max-w-screen-sm mx-auto sm:max-w-screen-lg">
                <div className="flex flex-col flex-1 items-center sm:items-start">
                    <h1 className="index">Explora nuestros paquetes y elige el ideal para tu evento.</h1>
                    <div className="photo-frame-main w-full">
                        <div className="photo-content">
                            <h2>Todos los paquetes contienen:</h2>
                            <li>Fotos ilimitadas.</li>
                            <li>Fotos con logo personalizado.</li>
                            <li>Todas las fotos del evento en digital</li>
                            <li>Impresion de alta calidad hecha con camara profesional.</li>
                            <li>2 Personas de Staff.</li>
                        </div>
                    </div>
                    <div className="photo-frame-main w-full">
                        <div className="photo-content">
                            <h2>Hay mas cosas, solo pregunta si se puede modificar tu paquete:</h2>
                            <li>Fotos en memoria USB.</li>
                            <li>Entrega de un albun de fotos.</li>
                        </div>
                    </div>
                </div>
                <div className="photo-gallery grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="photo-frame w-full">
                        <div className="photo-content">
                            <h1>🕐 1 Hora 🕐</h1>
                            <hr></hr>
                            <h2>💸 $2500 💸</h2>
                            <hr></hr>
                            <p>Servicio sugerido: 50 - 100 personas.</p>
                        </div>
                    </div>
                    <div className="photo-frame w-full">
                        <div className="photo-content">
                            <h1>🕑 2 Horas 🕑</h1>
                            <hr></hr>
                            <h2>💸 $3200 💸</h2>
                            <hr></hr>
                            <p>Servicio sugerido: 100 - 150 personas.</p>
                        </div>
                    </div>
                    <div className="photo-frame w-full">
                        <div className="photo-content">
                            <h1>🕒 3 Horas 🕒</h1>
                            <hr></hr>
                            <h2>💸 $4200 💸</h2>
                            <hr></hr>
                            <p>Servicio sugerido: 150 - 200 personas.</p>
                        </div>
                    </div>
                    <div className="photo-frame w-full">
                        <div className="photo-content">
                            <h1>🕓 4 Horas 🕓</h1>
                            <hr></hr>
                            <h2>💸 $5200 💸</h2>
                            <hr></hr>
                            <p>Servicio sugerido: 200 - 250 personas.</p>
                        </div>
                    </div>
                    <div className="photo-frame w-full">
                        <div className="photo-content">
                            <h1>🕔 5 Horas 🕔</h1>
                            <hr></hr>
                            <h2>💸 $5800 💸</h2>
                            <hr></hr>
                            <p>Servicio sugerido: 200 - 250 personas.</p>
                        </div>
                    </div>
                </div>
            </main>

            <Footer/>
        </>
    );
}
