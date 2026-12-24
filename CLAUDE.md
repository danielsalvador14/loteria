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

**Si un cambio altera este mapa, actualízalo en el mismo merge request.**

```
App.tsx  ── estado: settings (Settings) y ancho del panel, ambos en localStorage
  ├─ ControlPanel.tsx  (panel izquierdo; edita settings vía onSettings)
  │    └─ PageSection     tamaño de hoja y margen
  ├─ PanelResizer.tsx  (divisor)
  └─ Sheet.tsx         (hoja a tamaño real en cm; es el nodo que se exporta)
```

`geo = getGeometry(page, dpi)` (`lib/dimensions.ts`) da las medidas y los px de exportación.

### Recetas

- **Nuevo ajuste**: tipo en `types.ts` → valor en `DEFAULT_SETTINGS` → validación en
  `normalizeSettings` → control en `ControlPanel` → uso en `Sheet`.
- **Nueva fuente**: importarla en `main.tsx` desde Fontsource; si no, no sale en el PNG.
