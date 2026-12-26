<div align="center">

<a href="https://danielsalvador14.github.io/loteria/"><img src="docs/media/portada.svg" alt="Lotería: generador de tablas de lotería mexicana para imprimir, con un QR en cada tabla" width="100%"></a>

<p>
  <a href="https://react.dev"><img alt="React 19" src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB"></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript 7" src="https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white"></a>
  <a href="https://vite.dev"><img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white"></a>
  <a href="https://tailwindcss.com"><img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS-4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8"></a>
  <a href="https://lucide.dev"><img alt="Lucide" src="https://img.shields.io/badge/Lucide-F56565?style=for-the-badge&logo=lucide&logoColor=white"></a>
  <a href="https://fontsource.org"><img alt="Fontsource" src="https://img.shields.io/badge/Fontsource-1F2937?style=for-the-badge&logo=googlefonts&logoColor=white"></a>
  <a href="https://danielsalvador14.github.io/loteria/"><img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub%20Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white"></a>
</p>

[![Publicación](https://github.com/danielsalvador14/loteria/actions/workflows/deploy.yml/badge.svg)](https://github.com/danielsalvador14/loteria/actions/workflows/deploy.yml)

### [Abrir la aplicación →](https://danielsalvador14.github.io/loteria/)

Sin cuentas ni instalación. Tu juego se guarda solo en tu navegador.

</div>

## Así funciona

Elige cuántas tablas quieres y genera el juego. El número grande cuenta las formas de ganar
repetidas: con **0**, ninguna tabla gana con las mismas 4 cartas que otra.

<img src="docs/media/demo.gif" alt="Se genera un juego de 50 tablas con 0 formas de ganar repetidas, se recorren las hojas y se acomodan 2 y 4 tablas por hoja" width="100%">

## Lo que puedes hacer

<table>
<tr>
<td width="50%" valign="top">

### Cambiar cualquier carta

Haz clic en una carta y elige otra. Antes de cambiarla ves si repetiría una forma de ganar, y todo se puede deshacer.

<img src="docs/media/editar.gif" alt="Se hace clic en una carta, se busca otra por su nombre, se cambia y después se deshace el cambio">

</td>
<td width="50%" valign="top">

### Un QR en cada tabla

Al escanearlo se abre esa tabla en el celular. Desde ahí se ven las demás del juego en una galería o se edita una copia, de esa tabla o de todas.

<img src="docs/media/qr.gif" alt="Junto a la tabla impresa, un celular muestra la tabla de su QR, pasa a la siguiente y edita una copia">

</td>
</tr>
<tr>
<td width="50%" valign="top">

### La hoja a tu gusto

Borde de 4 estilos y cualquier color, esquinas redondeadas, separación entre cartas y tamaño del QR.

<img src="docs/media/hoja.gif" alt="Se cambian el estilo, el grosor y el color del borde, las esquinas y la separación entre las cartas">

</td>
<td width="50%" valign="top">

### Listo para imprimir

El juego completo en un PDF a tamaño real, o solo la hoja que estás viendo. Así salen con 1, 2 y 4 tablas por hoja.

<img src="docs/media/galeria.webp" alt="Tres hojas exportadas con 1, 2 y 4 tablas por hoja">

</td>
</tr>
</table>

<img src="docs/media/guirnalda.svg" alt="" width="100%">

## Uso

```bash
git clone --recurse-submodules https://github.com/danielsalvador14/loteria.git
cd loteria
npm install
npm run dev      # abre http://localhost:5173
npm run build    # chequeo de tipos (tsc) + versión de producción en dist/
```

Antes de imprimir todo el juego, imprime una hoja y escanea su QR con un celular.

## Especificaciones

| Tema | Detalle |
|---|---|
| **Juego** | De 1 a 100 tablas (predeterminado 30), cada una con 16 de las 54 cartas en 4 × 4 |
| **Formas de ganar** | 20: filas, columnas, diagonales, cuatro esquinas y cuadritos ([reglas completas](docs/reglas-del-juego.md)) |
| **Hoja** | Carta 216 × 279 mm (predeterminado), Oficio México 216 × 340 mm o personalizado |
| **Tablas por hoja** | 1, 2 (hoja horizontal) o 4, con líneas para cortar opcionales |
| **Margen** | De 0 a 3 cm (predeterminado 0.8 cm) |
| **QR** | De 1.5 a 3 cm (predeterminado 1.8 cm) |
| **Exportación** | PDF a 360 o 720 DPI con todas las hojas, solo la actual o solo la expansión, e impresión directa. Carta a 360 DPI: 3060 × 3960 px |
| **Guardado** | Tablas y ajustes se guardan solos en el navegador; también en un archivo `.json` |

<details>
<summary><b>Todas las funciones en detalle</b></summary>

<br>

- **Generador**: evita que dos tablas ganen con las mismas 4 cartas, varía la posición de cada carta y usa las 54 de forma pareja. Dos personas aún pueden ganar con la misma carta cantada; el generador hace que pase menos.
- **Indicador de repeticiones**: además de las formas de ganar repetidas, muestra las cartas que coinciden en la misma posición y el máximo de cartas en común entre dos tablas. Si hay repeticiones, dice cuáles son y en qué tablas.
- **Tablas**: agregar, rehacer, duplicar o eliminar una sola, sin tocar las demás. Todo se puede deshacer.
- **Selector de cartas**: busca por nombre o número. Si eliges una carta que ya está en la tabla, las dos cambian de lugar.
- **QR**: lleva la tabla y la semilla del juego en el enlace; con ella se vuelven a generar las demás tablas. Las ediciones a mano no van en la semilla: la tabla editada se abre bien, pero los demás QR no la conocen. La app lo avisa.
- **Expandir un juego**: al escanear una tabla ya impresa puedes pedir más tablas, hasta 100 en total. Las anteriores no cambian y las nuevas no repiten formas de ganar con ellas; llevan «Expansión 1» en el pie, su QR muestra el juego completo y se pueden descargar o imprimir solas. Para expandir otra vez, escanea una tabla de la última expansión.
- **Sin celular**: junto a cada QR se imprimen los 16 números de la tabla en su posición.
- **Juego en archivo**: descarga las tablas y los ajustes en un `.json` y vuelve a cargarlos en otro navegador.

</details>

## Imágenes de las cartas

La app empieza con las cartas de ejemplo, las que se ven en esta página. Para usar otro conjunto se
escribe su nombre en «Cartas» y se pulsa «Cargar cartas»; también se pueden quitar las imágenes y dejar
solo número y nombre.

| Conjunto | Carpeta | Número y nombre |
|---|---|---|
| `cartas_ejemplo` (libres de derechos) | [public/cartas_ejemplo/](public/cartas_ejemplo/LEEME.md) | Los agrega la app |
| `original` | `public/original/` | Ya vienen en la imagen |

Si la casilla es más ancha que la imagen, el resto se rellena con los colores de sus orillas. Al cambiar
imágenes hay que volver a generarlos con `python3 scripts/fondos.py` (necesita Pillow).

## Publicación

Cada cambio integrado a `main` se compila y publica solo en
[GitHub Pages](https://danielsalvador14.github.io/loteria/) (`.github/workflows/deploy.yml`).

El juego se guarda por navegador y dominio: para pasar uno de `localhost` a la versión en línea, descarga
el `.json` y cárgalo allá. En `localhost` los QR también abren la versión en línea.

## Estructura

<details>
<summary><b>Ver archivo por archivo</b></summary>

```
.core-ai/                  reglas compartidas (submódulo)
docs/
  reglas-del-juego.md      posiciones, formas de ganar, cartas, generador y QR
  conventions.md           reglas propias del proyecto
  media/                   portada, GIF e imágenes de este README
public/
  cartas_ejemplo/          imágenes libres de derechos, solo el dibujo
  original/                imágenes con número y nombre incluidos
  favicon.svg              ícono de la pestaña del navegador
scripts/fondos.py          genera los colores de relleno de las cartas
src/
  App.tsx                  elige entre el generador y la tabla de un QR
  components/
    Designer.tsx           generador: juego con historial, vista previa, impresión y exportación
    Viewer.tsx             página que abre el QR, pensada para celular
    ExpandSet.tsx          pedir más tablas para el juego de un QR
    SetGallery.tsx         galería con todas las tablas del juego de un QR
    ControlPanel.tsx       panel lateral: generador, tablas, hoja, guardar e imprimir
    DownloadButton.tsx     descargar el PDF: todas las hojas, la actual o la expansión
    RepeatMeter.tsx        indicador de repeticiones
    CardSetSection.tsx     cargar un conjunto de imágenes
    BorderSection.tsx      borde de las cartas
    PageSection.tsx        tamaño de hoja y margen
    PanelResizer.tsx       divisor arrastrable para el ancho del panel
    Sheet.tsx              hoja a tamaño real en cm (se exporta y se imprime)
    TableGrid.tsx          las 16 cartas de una tabla
    CardFace.tsx           una carta: imagen o carta provisional
    TableQr.tsx            QR de una tabla
    CardPicker.tsx         ventana para elegir una carta
    EditBanner.tsx         aviso de tablas editadas a mano
    ui.tsx                 controles reutilizables
  lib/
    cards.ts               las 54 cartas, búsqueda y cambio de carta
    rules.ts               formas de ganar y análisis de repeticiones
    generator.ts           generador de tablas
    tableSet.ts            juego completo a partir de una semilla
    tableCode.ts           código del enlace del QR
    cardSets.ts            conjuntos de imágenes
    cardBackgrounds.json   colores de relleno (los genera scripts/fondos.py)
    dimensions.ts          medidas de hoja, DPI y límites
    exportPdf.ts           captura las hojas con html-to-image y descarga el PDF
    pdf.ts                 arma el PDF con una imagen por página
    defaults.ts            valores de fábrica
    config.ts              exportar / importar / validar el juego en .json
    storage.ts             guardado en el navegador
    svg.ts                 limpieza de SVG
    types.ts               tipos del dominio
```

</details>

Para contribuir, sigue las [reglas compartidas](https://github.com/danielsalvador14/core-ai/tree/main/reglas)
y las [propias del proyecto](docs/conventions.md). Si clonaste sin `--recurse-submodules`,
`git submodule update --init` descarga las reglas en `.core-ai/` (la app compila sin ellas).
