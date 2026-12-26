import type { ExportDpi, Page, PagePresetId, Settings } from './types';

// Todas las medidas físicas en centímetros.
export const CSS_DPI = 96; // 1in CSS = 96px
export const CM_TO_PX = CSS_DPI / 2.54;

/** Resoluciones de exportación: 360 DPI y su doble. */
export const EXPORT_DPI_OPTIONS: readonly ExportDpi[] = [360, 720];
export const DEFAULT_EXPORT_DPI: ExportDpi = 360;

export const isExportDpi = (v: unknown): v is ExportDpi => (EXPORT_DPI_OPTIONS as readonly unknown[]).includes(v);

/** Lado máximo de la imagen de una hoja: html-to-image reduce la imagen sin avisar si lo supera. */
export const MAX_EXPORT_SIDE = 16384;

/** true si la imagen saldría reducida, con menos DPI de los elegidos. */
export const exceedsCanvasLimit = ({ w, h }: { w: number; h: number }): boolean => w > MAX_EXPORT_SIDE || h > MAX_EXPORT_SIDE;

export interface PagePreset {
  id: PagePresetId;
  label: string;
  w: number | null;
  h: number | null;
}

export const PAGE_PRESETS: readonly PagePreset[] = [
  { id: 'carta', label: 'Carta', w: 21.59, h: 27.94 },
  { id: 'oficio-mx', label: 'Oficio México', w: 21.59, h: 34.0 },
  { id: 'custom', label: 'Personalizado', w: null, h: null },
];

export const PAGE_LIMITS = { minW: 10, maxW: 60, minH: 15, maxH: 80, maxMargin: 3 };

export const DEFAULT_PAGE: Page = { preset: 'carta', w: 21.59, h: 27.94, margin: 0.8 };

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

/** Lado del QR en cm. Menos de 1.5 cm deja módulos muy chicos para la cámara de un celular. */
export const QR_LIMITS = { min: 1.5, max: 3 };
/** Espacio entre tablas de una misma hoja (por ahí se corta), en cm. */
const TABLE_GAP = 0.8;
/** Espacio entre las cartas y el pie con el QR, en cm. */
export const FOOTER_GAP = 0.12;

export interface Geometry {
  /** Medidas de la hoja ya orientada: con 2 tablas va horizontal. */
  sheet: { w: number; h: number };
  usable: { w: number; h: number };
  sheetPx: { w: number; h: number };
  exportDpi: ExportDpi;
  exportPx: { w: number; h: number };
  cols: number;
  rows: number;
  tableGap: number;
  /** Medidas de cada tabla con su pie. */
  table: { w: number; h: number };
}

/** Geometría de la hoja (cm) a partir del tamaño, el margen y las tablas por hoja. */
export function getGeometry({ page, perPage, exportDpi }: Settings): Geometry {
  const sheet = perPage === 2 ? { w: page.h, h: page.w } : { w: page.w, h: page.h };
  const usable = { w: sheet.w - page.margin * 2, h: sheet.h - page.margin * 2 };
  const cols = perPage === 1 ? 1 : 2;
  const rows = perPage === 4 ? 2 : 1;
  return {
    sheet,
    usable,
    exportDpi,
    sheetPx: { w: sheet.w * CM_TO_PX, h: sheet.h * CM_TO_PX },
    exportPx: { w: Math.round((sheet.w / 2.54) * exportDpi), h: Math.round((sheet.h / 2.54) * exportDpi) },
    cols,
    rows,
    tableGap: TABLE_GAP,
    table: { w: (usable.w - TABLE_GAP * (cols - 1)) / cols, h: (usable.h - TABLE_GAP * (rows - 1)) / rows },
  };
}

/** Valida/corrige una página (para configuraciones cargadas). */
export function sanitizePage(page: Partial<Record<keyof Page, unknown>>): Page {
  const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const w = clamp(num(page.w, DEFAULT_PAGE.w), PAGE_LIMITS.minW, PAGE_LIMITS.maxW);
  const h = clamp(num(page.h, DEFAULT_PAGE.h), PAGE_LIMITS.minH, PAGE_LIMITS.maxH);
  const margin = clamp(num(page.margin, DEFAULT_PAGE.margin), 0, Math.min(PAGE_LIMITS.maxMargin, w / 4, h / 4));
  const wanted = page.preset === undefined ? DEFAULT_PAGE.preset : page.preset;
  const preset = PAGE_PRESETS.find((x) => x.id === wanted)?.id ?? 'custom';
  return { preset, w, h, margin };
}
