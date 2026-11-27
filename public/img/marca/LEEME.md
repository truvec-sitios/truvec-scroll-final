# Logo y colores de Truvec

## Archivos

- `logo-truvec.svg`: logo para fondos oscuros, con letras blancas.
- `logo-truvec-fondo-claro.svg`: logo para fondos claros, con letras azul marino.

- `final-fondo-oscuro.svg` y `final-fondo-claro.svg`: logo final, vectorizado
  de `Code_Generated_Image.png`, con fondo transparente. El oscuro lleva las
  letras blancas; el claro, azul marino (`#0B2230`). El techo se trazó por
  capas de tono (14 bandas de oscuro a claro) para que cada teja conserve su
  relieve. Pesan 1,5 MB cada uno por ese detalle.
- `logo-truvec-imagen.svg`: primera vectorización de `Code_Generated_Image.png` (la
  imagen generada por Henry), con su mismo fondo azul oscuro. El lema y
  «TRUVEC» son trazos, no texto, así que se ven igual en cualquier equipo.
  Pesa unos 390 KB por el detalle de las tejas.
- `Code_Generated_Image.png`: imagen de origen de ese logo.

Los dos primeros se redibujaron en vector a partir del cierre del video de la marca
(`fuentes/marca.mp4`). Son una reconstrucción y no el archivo oficial: si la
empresa tiene el logo original en vector (`.ai`, `.eps` o `.svg`), conviene
reemplazarlos por ese.

Las letras van como texto con fuentes comunes (Montserrat y Manrope, con Arial
de respaldo). Si se usa como `<img>`, el navegador puede dibujarlas con una
fuente de respaldo.

## Colores medidos en el logo

Se tomó la mediana de los píxeles de cada zona en el último fotograma del video.

| Color | Medido | Usado | Dónde aparece en el logo |
| --- | --- | --- | --- |
| Verde | `#2BAB43` | `#2BA84A` | Franja exterior del techo |
| Naranja | `#FB914F` | `#F58A45` | Franjas interiores y ventana |
| Teja | `#DC6C69` | `#D6605A` | Techo de tejas |
| Azul marino | `#051A23` | `#0B2230` | Fondo del video |
| Blanco | `#F8F0FB` | `#FFFFFF` | «TRUVEC» y el lema |

Los valores usados son un poco más oscuros que los medidos. En el video, el
brillo del logo aclara los colores.

## Paleta del sitio (regla 60-30-10)

La paleta se aplica en `src/style.css`, sección «1. VARIABLES».

| Variable | Valor | Uso | Proporción |
| --- | --- | --- | --- |
| `--claro`, `--claro-2`, `--blanco` | `#F4F6F7`, `#E6ECEF`, `#FFFFFF` | Fondos de las secciones claras | 60 % |
| `--marino`, `--marino-2`, `--marino-3` | `#0B2230`, `#14344A`, `#2B4B61` | Barra, bloques oscuros, pie y mapa | 30 % |
| `--acento` | `#F58A45` | Botones, rótulos y cursivas de los títulos | 10 % |
| `--acento-osc` | `#B4501C` | Naranja legible sobre fondo claro | |
| `--terracota` | `#D6605A` | Palabras resaltadas e «IFT» | |
| `--verde` | `#14532D` | Franja de accesos de arriba | |
| `--texto`, `--suave` | `#0F2230`, `#52606B` | Texto sobre fondo claro | |

Contraste medido (WCAG):

| Combinación | Contraste |
| --- | --- |
| Marino sobre botón naranja | 6,7:1 |
| Naranja sobre marino | 6,7:1 |
| Texto suave sobre fondo claro | 6,0:1 |
| Naranja oscuro sobre fondo claro | 4,7:1 |
| Blanco sobre la franja verde | 9,1:1 |
| Teja sobre fondo claro | 3,4:1 (solo títulos grandes) |
