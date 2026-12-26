# Lotería

Generador de tablas de lotería mexicana para imprimir.

[Abrir la aplicación](https://danielsalvador14.github.io/loteria/)

## Qué hace

- **Genera** de 1 a 100 tablas de 4 × 4 al azar, buscando que ninguna gane con las mismas 4 cartas
  que otra, y muestra cuántas repeticiones hay.
- **Edita**: clic en una carta de la hoja para cambiarla por otra. Todo se puede deshacer.
- **Imprime** 1, 2 o 4 tablas por hoja, como PDF o como PNG a 360 o 720 DPI.
- **QR en cada tabla**: abre esa tabla en el celular y, con su semilla, todo el juego: se pueden ver las
  demás tablas o editar una copia sin repetir formas de ganar.

Las reglas completas están en [docs/reglas-del-juego.md](docs/reglas-del-juego.md).

## Imágenes de las cartas

La app empieza con las cartas de ejemplo. Para usar otro conjunto se escribe su nombre en «Cartas» y se
pulsa «Cargar cartas»; también se pueden quitar las imágenes y dejar solo número y nombre.

| Conjunto | Carpeta | Número y nombre |
|---|---|---|
| `cartas_ejemplo` (libres de derechos) | [public/cartas_ejemplo/](public/cartas_ejemplo/LEEME.md) | Los agrega la app |
| `original` | `public/original/` | Ya vienen en la imagen |

Si la casilla es más ancha que la imagen, el resto se rellena con los colores de sus orillas. Al cambiar
imágenes hay que volver a generarlos con `python3 scripts/fondos.py` (necesita Pillow).

## Uso

```bash
git clone --recurse-submodules https://github.com/danielsalvador14/loteria.git
npm install
npm run dev      # http://localhost:5173
npm run build    # chequeo de tipos + versión de producción en dist/
```

Cada cambio integrado a `main` se publica solo en GitHub Pages.

## Estructura

```
.core-ai/                  reglas compartidas (submódulo)
docs/
  reglas-del-juego.md      posiciones, formas de ganar, cartas, generador y QR
  conventions.md           reglas propias del proyecto
public/
  cartas_ejemplo/          imágenes libres de derechos, solo el dibujo
  original/                imágenes con número y nombre incluidos
scripts/fondos.py          genera los colores de relleno de las cartas
src/
  App.tsx                  elige entre el generador y la tabla de un QR
  components/              generador, hoja, selector de cartas, página del QR y controles (ui.tsx)
  lib/                     cartas, reglas, generador, código del QR, medidas y exportación
```

Para contribuir, sigue las reglas de `.core-ai/reglas/` y [docs/conventions.md](docs/conventions.md).
