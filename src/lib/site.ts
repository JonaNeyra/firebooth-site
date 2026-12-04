import type { IconType } from "react-icons";
import { PiFacebookLogo, PiInstagramLogo, PiTiktokLogo } from "react-icons/pi";

export const site = {
    name: "FireBooth",
    tagline: "Cabina fotográfica para eventos",
    description:
        "Cabina fotográfica para bodas, XV años y fiestas: fotos ilimitadas, fotos impresas en tu evento, tu logo en cada foto y accesorios para todos.",
    // Mensaje directo de Instagram: el canal principal para reservar
    bookingUrl: "https://ig.me/m/cabinafotograficabloombooth",
};

export const navLinks = [
    { href: "/", label: "Inicio" },
    { href: "/pricing", label: "Paquetes" },
    { href: "/contact", label: "Contacto" },
];

export const socials: { label: string; handle: string; href: string; icon: IconType }[] = [
    {
        label: "Instagram",
        handle: "@cabinafotograficabloombooth",
        href: "https://www.instagram.com/cabinafotograficabloombooth",
        icon: PiInstagramLogo,
    },
    {
        label: "Facebook",
        handle: "BloomBooth",
        href: "https://www.facebook.com/share/12FQbLyHVXF/?mibextid=wwXIfr",
        icon: PiFacebookLogo,
    },
    {
        label: "TikTok",
        handle: "@bloombooth.cabina",
        href: "https://www.tiktok.com/@bloombooth.cabina",
        icon: PiTiktokLogo,
    },
];

export const packages = [
    { hours: 1, price: 2500, guests: "50 – 100" },
    { hours: 2, price: 3200, guests: "100 – 150" },
    { hours: 3, price: 4200, guests: "150 – 200" },
    { hours: 4, price: 5200, guests: "200 – 250" },
    { hours: 5, price: 5800, guests: "200 – 250" },
];

export const included = [
    "Fotos ilimitadas durante todo el servicio",
    "Diseño con tu logo o nombres en cada foto",
    "Todas las fotos del evento en digital",
    "Impresión de alta calidad con cámara profesional",
    "2 personas de staff para atender a tus invitados",
];

export const extras = ["Fotos en memoria USB", "Álbum impreso con las fotos del evento"];

export const formatPrice = (n: number) =>
    new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 })
        .format(n)
        .replace("MXN", "")
        .trim();
