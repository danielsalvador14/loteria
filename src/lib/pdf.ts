const PT_PER_CM = 72 / 2.54;

export interface PdfPage {
  jpeg: Blob;
  /** Tamaño de la imagen en píxeles. */
  px: { w: number; h: number };
  /** Tamaño físico de la hoja en cm. */
  cm: { w: number; h: number };
}

/** Arma un PDF con una imagen JPEG a hoja completa por página, al tamaño físico indicado. */
export function buildPdf(pages: readonly PdfPage[]): Blob {
  const parts: (string | Blob)[] = [];
  const offsets: number[] = [];
  let length = 0;
  // Todo el texto es ASCII: un carácter es un byte y las posiciones de la tabla xref cuadran
  const add = (part: string | Blob) => {
    parts.push(part);
    length += typeof part === 'string' ? part.length : part.size;
  };
  const object = (...body: (string | Blob)[]) => {
    offsets.push(length);
    add(`${offsets.length} 0 obj\n`);
    body.forEach(add);
    add('\nendobj\n');
  };

  // Objetos 1 y 2: catálogo y lista de páginas; después, tres por página (página, contenido e imagen)
  const pageId = (i: number) => 3 + i * 3;
  add('%PDF-1.4\n');
  object('<< /Type /Catalog /Pages 2 0 R >>');
  object(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${pageId(i)} 0 R`).join(' ')}] >>`);
  pages.forEach(({ jpeg, px, cm }, i) => {
    const id = pageId(i);
    const w = (cm.w * PT_PER_CM).toFixed(3);
    const h = (cm.h * PT_PER_CM).toFixed(3);
    const content = `q ${w} 0 0 ${h} 0 0 cm /Hoja Do Q`;
    object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Hoja ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`);
    object(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    object(
      `<< /Type /XObject /Subtype /Image /Width ${px.w} /Height ${px.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.size} >>\nstream\n`,
      jpeg,
      '\nendstream',
    );
  });

  const xref = length;
  const size = offsets.length + 1;
  add(`xref\n0 ${size}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`);
  add(`trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}
