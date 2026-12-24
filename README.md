# Lotería

Generador de tablas de lotería mexicana para imprimir.

[Abrir la aplicación](https://danielsalvador14.github.io/loteria/)

## Qué hace

- **Genera** de 1 a 100 tablas de 4 × 4 al azar, buscando que ninguna gane con las mismas 4 cartas
  que otra, y muestra cuántas repeticiones hay.
- **Edita**: clic en una carta de la hoja para cambiarla por otra. Todo se puede deshacer.
- **Imprime** 1, 2 o 4 tablas por hoja, como PDF o como PNG a 360 o 720 DPI.
- **QR en cada tabla**: abre esa tabla en el celular, con opción de editar una copia.

Las reglas completas están en [docs/reglas-del-juego.md](docs/reglas-del-juego.md). Las imágenes de
las cartas van en [src/assets/cartas/](src/assets/cartas/LEEME.md).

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
src/
  App.tsx                  elige entre el generador y la tabla de un QR
  assets/cartas/           imágenes de las 54 cartas
  components/              generador, hoja, selector de cartas, página del QR y controles (ui.tsx)
  lib/                     cartas, reglas, generador, código del QR, medidas y exportación
```

Para contribuir, sigue las reglas de `.core-ai/reglas/` y [docs/conventions.md](docs/conventions.md).
