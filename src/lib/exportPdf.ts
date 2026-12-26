import { getFontEmbedCSS, toCanvas } from 'html-to-image';
import { CSS_DPI, type Geometry } from './dimensions';
import { buildPdf, type PdfPage } from './pdf';

/** Calidad del JPEG de cada hoja: sin defectos visibles y mucho más ligero que un PNG. */
const JPEG_QUALITY = 0.95;

function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const toJpegBlob = (canvas: HTMLCanvasElement): Promise<Blob> =>
  new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se pudo generar la imagen de la hoja.'))), 'image/jpeg', JPEG_QUALITY),
  );

export interface ExportOptions {
  geo: Geometry;
  filename: string;
  /** Avisa qué hoja se está generando, contando desde 1. */
  onProgress?: (page: number) => void;
}

/** Descarga un PDF con una página a tamaño real por cada hoja, en el orden recibido. */
export async function exportSheetsPdf(nodes: readonly HTMLElement[], { geo, filename, onProgress }: ExportOptions): Promise<void> {
  if (!nodes.length) throw new Error('No hay hojas para exportar.');
  await document.fonts.ready;
  const { exportPx, exportDpi: dpi, sheet } = geo;
  // Todas las hojas usan las mismas fuentes: se incrustan una sola vez
  const fontEmbedCSS = await getFontEmbedCSS(nodes[0]);
  const pages: PdfPage[] = [];

  // Una por una: a esta resolución, varios lienzos a la vez agotarían la memoria
  for (const [i, node] of nodes.entries()) {
    onProgress?.(i + 1);
    const options = {
      cacheBust: true,
      fontEmbedCSS,
      backgroundColor: '#ffffff',
      width: node.offsetWidth,
      height: node.offsetHeight,
      // Tamaño exacto del lienzo final: ancho x alto de la hoja a la resolución elegida
      // (+0.001 evita que el redondeo de coma flotante trunque un píxel: 4015.999 -> 4015)
      canvasWidth: ((exportPx.w + 0.001) * CSS_DPI) / dpi,
      canvasHeight: ((exportPx.h + 0.001) * CSS_DPI) / dpi,
      pixelRatio: dpi / CSS_DPI,
    };
    // Primera pasada de "calentamiento": html-to-image a veces omite imágenes/fuentes en la primera captura.
    await toCanvas(node, { ...options, pixelRatio: 0.25 });
    const canvas = await toCanvas(node, options);
    pages.push({ jpeg: await toJpegBlob(canvas), px: { w: canvas.width, h: canvas.height }, cm: sheet });
    canvas.width = canvas.height = 0; // libera la memoria del lienzo sin esperar al recolector
  }
  download(buildPdf(pages), filename);
}
