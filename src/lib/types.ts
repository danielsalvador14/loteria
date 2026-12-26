// Modelo de dominio de la aplicación.

export type ExportDpi = 360 | 720;
export type PagePresetId = 'carta' | 'oficio-mx' | 'custom';
export type TablesPerPage = 1 | 2 | 4;
/** Cómo se acomoda la imagen en su casilla: completa (con relleno del color de sus orillas) o recortada. */
export type CardFit = 'contain' | 'cover';
/** Conjunto de imágenes: el nombre de su carpeta en `public/`. */
export type CardSetId = 'cartas_ejemplo' | 'original';
/** `none` = sin imágenes, solo número y nombre. */
export type CardSetChoice = CardSetId | 'none';
export type BorderStyle = 'none' | 'solid' | 'double' | 'dashed' | 'dotted';

/** Borde de cada carta; `radiusMm` redondea las esquinas aunque no haya línea. */
export interface CardBorder {
  style: BorderStyle;
  widthMm: number;
  color: string;
  radiusMm: number;
}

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
  cardSet: CardSetChoice;
  border: CardBorder;
  /** Líneas punteadas para cortar cuando hay varias tablas por hoja. */
  cutLines: boolean;
}
