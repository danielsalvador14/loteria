// Modelo de dominio de la aplicación.

export type ExportDpi = 360 | 720;
export type PagePresetId = 'carta' | 'oficio-mx' | 'custom';
export type TablesPerPage = 1 | 2 | 4;
/** Cómo se acomoda la imagen en su casilla: completa o llenando el espacio (recorta). */
export type CardFit = 'contain' | 'cover';
/** Conjunto de imágenes: el nombre de su carpeta en `public/`. */
export type CardSetId = 'cartas_ejemplo' | 'original';

/** Hoja: medidas y margen en cm. */
export interface Page {
  preset: PagePresetId;
  w: number;
  h: number;
  margin: number;
}

/**
 * Tabla de lotería: 16 números de carta (1–54) distintos, en orden de posición.
 * El índice 0 es la posición 1 (arriba a la izquierda) y el 15 la posición 16.
 */
export type Table = readonly number[];

export interface Settings {
  page: Page;
  exportDpi: ExportDpi;
  perPage: TablesPerPage;
  /** Cantidad de tablas que crea el generador. */
  count: number;
  /** Lado del QR en cm, con su margen blanco. */
  qrCm: number;
  /** Separación entre cartas en mm. */
  gapMm: number;
  fit: CardFit;
  /** Imágenes de las cartas; null = sin imágenes, solo número y nombre. */
  cardSet: CardSetId | null;
  /** Líneas punteadas para cortar cuando hay varias tablas por hoja. */
  cutLines: boolean;
}
