import "@/components/iso/iso.css";
import "@/components/booth/booth.css";
import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { Instrument_Serif, Outfit } from "next/font/google";

const display = Instrument_Serif({
    subsets: ["latin"],
    weight: "400",
    style: ["normal", "italic"],
    variable: "--font-display",
    display: "swap",
});

const sans = Outfit({
    subsets: ["latin"],
    weight: ["300", "400", "500", "600"],
    variable: "--font-sans",
    display: "swap",
});

export default function App({ Component, pageProps }: AppProps) {
    return (
        <div className={`${display.variable} ${sans.variable} font-sans`}>
            <Component {...pageProps} />
        </div>
    );
}
