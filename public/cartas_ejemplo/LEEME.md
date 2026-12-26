# Imágenes de ejemplo (libres de derechos)

Coloca aquí las 54 imágenes del conjunto `cartas_ejemplo`. Mientras falte alguna, se muestra una
carta provisional con su número y nombre.

- El nombre es el número de la carta (`01.webp` … `54.webp`) o el número y su nombre, sin acentos
  y con guiones: `01-el-gallo.webp`. Si lleva nombre, manda el nombre y no el número.
- Formato: `webp` de 1000 px de ancho, como el resto. También se aceptan `png`, `jpg`, `jpeg`, `avif` y
  `svg`. Una sola imagen por carta.
- La imagen lleva **solo el dibujo**: la app le pone encima el número (arriba a la izquierda) y el nombre
  (abajo). Conviene dejar libres esas orillas.
- Todas de 2:3, en vertical. Si cambia la proporción, actualiza `ratio` en `src/lib/cardSets.ts`.
- La lista de números y nombres está en `docs/reglas-del-juego.md`.
- Después de agregar imágenes con `npm run dev` abierto, reinícialo.
