# FireBooth · Guía de uso del logo

**Idea:** una flama de tres brazos en contorno rodea el nombre y termina en una base curva que rodea la parte de abajo de las letras y del lente. Por dentro lleva tres plastas en capas, que son el fuego como lo vemos: brasa roja, naranja y núcleo dorado. Un lente de cámara ocupa el lugar de las dos o, así que se lee *FireB◉th*: fuego y fotografía en una sola pieza.

**Una sola distancia:** las plastas, el contorno y la base guardan la misma separación entre sí y con las letras (6.5 unidades del dibujo).

## Piezas

| Pieza | Archivo | Cuándo usarla |
|---|---|---|
| Isologo a color (con plastas) | `firebooth-isologo.svg` | Fondos claros: impresos, tira de fotos, documentos |
| Isologo para fondo oscuro | `firebooth-isologo-oscuro.svg` | Fondos carbón o negros: sitio web, letrero de la cabina |
| Logotipo sin flama | `firebooth-logotipo.svg` / `-oscuro.svg` | Espacios muy horizontales: encabezado web, firma de correo |
| Lente (ícono) | `firebooth-lente.svg` | Foto de perfil, sello, marca de agua, de 48 px en adelante |
| Lente chico | `firebooth-lente-chico.svg` | De 16 a 48 px: favicon y avatares pequeños |
| Una tinta (sin plastas) | `variantes/*-black`, `*-white`, `*-mono-ff6a2b` | Grabado, vinil, sellos, bordado, impresión a un color |
| Íconos web | `web/` | favicon.ico, apple-touch-icon, íconos PWA y `head-snippet.html` |
| Para Illustrator | `illustrator/` | PDF y SVG vectoriales con pocos nodos, para editar o mandar a imprenta (se generan con `python3 brand/logo/illustrator.py`) |
| Redes sociales | `redes/` | Perfil 1080×1080 y portada 1640×624 sobre carbón, logo en blanco: solo contorno, plastas en blanco o plastas a color |

## Color

| Nombre | HEX | RGB | Uso |
|---|---|---|---|
| Carbón | `#141A1C` | 20, 26, 28 | Letras y lente sobre fondo claro; fondo principal oscuro |
| Crema | `#F6EFE8` | 246, 239, 232 | Letras y lente sobre fondo oscuro |
| Fuego | `#FF6A2B` | 255, 106, 43 | Color de marca a una tinta; acentos |
| Brasa | `#E8322B` | 232, 50, 43 | Punta del degradado de la flama |
| Oro | `#FFB347` | 255, 179, 71 | Base del degradado de la flama |

- El contorno de la flama lleva degradado: rojo brasa en las puntas y oro en la base. Sobre fondo oscuro se usa una versión más luminosa del mismo degradado.
- Las plastas son tintas planas, de afuera hacia adentro: Brasa `#E8322B`, Fuego `#FF6A2B` y Oro `#FFB347`.
- Las plastas solo existen a color. En las versiones a una tinta, la flama queda en contorno con la misma base curva.
- La versión naranja a una tinta (`#FF6A2B`) va sobre fondos oscuros. Sobre crema o blanco tiene poco contraste para tamaños chicos.
- Para CMYK o Pantone, pide a la imprenta la equivalencia de los HEX y aprueba una prueba de color, sobre todo del naranja.

## Tipografía

- **Logo:** Grenze Gotisch (peso 520), convertida a trazos. Licencia SIL OFL, permite su uso en logotipos. Las letras ya son dibujo: no hace falta tener la fuente instalada para usar el logo.
- **Textos de la marca (sitio, flyers):** Instrument Serif para títulos y Outfit para el texto, como en el sitio.

## Espacio y tamaño

- **Área de protección:** deja libre alrededor del isologo al menos el diámetro del lente.
- **Tamaño mínimo:**
  - isologo: 120 px de ancho en pantalla, 3 cm impreso;
  - logotipo: 90 px, 2.5 cm;
  - lente: 16 px usando la versión chica.

## No hacer

- No estirar, inclinar ni rotar el logo.
- No rellenar la flama de un solo color ni cambiar el orden de las plastas (rojo afuera, oro al centro).
- No acercar ni alejar las plastas o la base de las letras: la distancia es una sola en todo el logo.
- No cambiar la tipografía ni separar el lente de la palabra.
- No añadir sombras, brillos ni contornos extra.
- No usar el degradado en las letras ni en el lente.
- No colocar el isologo sobre fotos con mucho detalle sin un fondo liso detrás.

## Notas técnicas

- La flama está hecha con trazos (`stroke`) de 6 unidades. Para corte de vinil o grabado láser, conviértela a contornos (en Illustrator: *Objeto › Expandir*; en Inkscape: *Trayecto › Trazo a trayecto*).
- Antes de registrarlo, recomiendo una búsqueda profesional de marca: bases del IMPI y búsqueda inversa de imágenes.
- Los archivos se regeneran en este orden: `python3 brand/logo/final.py` y luego `python3 brand/logo/plastas.py`. El segundo agrega las plastas, la base curva y el corte del contorno. Las imágenes de redes salen de `python3 brand/logo/redes.py`.
