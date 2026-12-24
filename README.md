# Lotería

Generador de tablas de lotería mexicana para imprimir.

[Abrir la aplicación](https://danielsalvador14.github.io/loteria/)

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
docs/conventions.md        reglas propias del proyecto
src/
  App.tsx                  estado global, vista previa y exportación
  components/              panel, hoja y controles reutilizables (ui.tsx)
  lib/                     tipos, medidas, configuración, saneado y exportación
```

Para contribuir, sigue las reglas de `.core-ai/reglas/` y [docs/conventions.md](docs/conventions.md).
