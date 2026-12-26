import { existsSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** Imágenes de una carpeta de `public/`. Se leen al arrancar: tras agregar cartas hay que reiniciar `dev`. */
function listImages(folder: string): string[] {
  const dir = new URL(`./public/${folder}/`, import.meta.url);
  return existsSync(dir) ? readdirSync(dir).filter((f) => /\.(png|jpe?g|webp|avif|svg)$/.test(f)).sort() : [];
}

export default defineConfig({
  // Rutas relativas: GitHub Pages sirve la app en una subcarpeta (/loteria/).
  base: './',
  define: {
    __CARD_FILES__: JSON.stringify({ cartas_ejemplo: listImages('cartas_ejemplo'), original: listImages('original') }),
  },
  plugins: [react(), tailwindcss()],
});
