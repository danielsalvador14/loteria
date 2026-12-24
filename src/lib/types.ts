// Modelo de dominio de la aplicación.

export type ExportDpi = 360 | 720;
export type PagePresetId = 'carta' | 'oficio-mx' | 'custom';

/** Hoja: medidas y margen en cm. */
export interface Page {
  preset: PagePresetId;
  w: number;
  h: number;
  margin: number;
}

export interface Settings {
  page: Page;
  exportDpi: ExportDpi;
  title: string;
  pageBg: string;
  textColor: string;
}
