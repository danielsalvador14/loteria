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

/** De qué juego salió una tabla: con la semilla se vuelve a generar completo. */
export interface SetRef {
  seed: number;
  /** Cuántas tablas tiene el juego, con sus expansiones. */
  count: number;
  /** Solo si se expandió: cuántas tablas tenía el juego original y cuántas agregó cada expansión; suman `count`. */
  parts?: readonly number[];
  /** Número de la tabla en ese juego, desde 1; 0 si se agregó después. */
  number: number;
}

/** Tabla dentro del juego que se edita. */
export interface GameTable {
  cards: Table;
  /** null en las tablas de versiones anteriores, sin semilla. */
  ref: SetRef | null;
  /** Se cambió o se agregó a mano: ya no es la que da la semilla. */
  edited: boolean;
}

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
