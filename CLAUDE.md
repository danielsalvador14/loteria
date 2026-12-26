# CLAUDE.md

Lotería: Generador de tablas de lotería mexicana para imprimir. Ver `README.md` para uso y estructura.

## Reglas compartidas (obligatorias)

@.core-ai/reglas/base.md
@.core-ai/reglas/react-vite.md
@docs/conventions.md

Vienen del submódulo `.core-ai`. **Si `.core-ai/` está vacío, las reglas no se cargaron**:
antes de cualquier otra cosa ejecuta `git submodule update --init` y lee
`.core-ai/reglas/base.md` y `.core-ai/reglas/react-vite.md`. Las reglas comunes no se
editan aquí, sino en el repositorio `core-ai`.

## Mapa del código

**Si un cambio altera este mapa, actualízalo en el mismo merge request.** Las reglas del juego
(posiciones, formas de ganar, cartas, generador y QR) están en
**[docs/reglas-del-juego.md](docs/reglas-del-juego.md)**: léelas antes de tocar las tablas.

```
App.tsx  ── según el # del enlace:
  ├─ Viewer.tsx    con código: la tabla del QR y «editar una copia» (pensado para celular)
  │    ├─ ExpandSet.tsx   pedir más tablas con la misma semilla
  │    └─ SetGallery.tsx  todas las tablas del juego en miniatura
  └─ Designer.tsx  sin código: settings, juego de tablas con historial (deshacer), exportación
       ├─ ControlPanel.tsx  generador, lista de tablas, hoja, guardar e imprimir
       │    ├─ RepeatMeter     indicador de repeticiones
       │    ├─ CardSetSection  cargar un conjunto de imágenes por su nombre
       │    ├─ BorderSection   borde de las cartas
       │    ├─ PageSection     tamaño de hoja y margen
       │    └─ DownloadButton  PDF de todas las hojas, la actual o la última expansión
       ├─ PanelResizer.tsx  (divisor; oculto en celular)
       ├─ Sheet.tsx         (hoja a tamaño real en cm; se exporta y se imprime)
       │    └─ TableGrid → CardFace (imagen o carta provisional) y TableQr
       ├─ EditBanner.tsx    aviso de tablas editadas a mano; también lo usa Viewer
       └─ CardPicker.tsx    elegir carta; también lo usa Viewer
```

- **Tablas**: `lib/cards.ts` (54 cartas, `isTable`, `placeCard`), `lib/rules.ts` (formas
  de ganar y repeticiones), `lib/generator.ts`, `lib/tableSet.ts` (juego a partir de una semilla y sus expansiones; generador
  congelado por `SEED_VERSION`), `lib/tableCode.ts` (código del QR).
- **Imágenes**: `lib/cardSets.ts` (conjuntos `cartas_ejemplo` y `original`); `vite.config.ts` lista
  los archivos de `public/<conjunto>/` y `scripts/fondos.py` genera `lib/cardBackgrounds.json`.
- **Medidas**: `getGeometry(settings)` en `lib/dimensions.ts`; con 2 tablas la hoja va horizontal.
- **Impresión y PDF**: `Designer` monta las hojas en `.print-area` solo mientras se imprime o exporta (`index.css`);
  `lib/exportPdf.ts` las captura una por una y `lib/pdf.ts` arma el archivo.
- **Guardado**: `lib/storage.ts` (localStorage) y `lib/config.ts` (`.json` y saneado).

### Recetas

- **Nuevo ajuste**: tipo en `types.ts` → valor en `DEFAULT_SETTINGS` → validación en
  `normalizeSettings` → control en `ControlPanel` → uso en `Sheet`.
- **Nueva forma de ganar**: entrada en `WIN_PATTERNS` (`rules.ts`) y en `docs/reglas-del-juego.md`.
- **Imágenes de cartas**: copiarlas en `public/cartas_ejemplo/` (ver su `LEEME.md`), ejecutar
  `python3 scripts/fondos.py` y reiniciar `dev`.
- **Nueva fuente**: importarla en `main.tsx` desde Fontsource; si no, no sale en el PDF.
