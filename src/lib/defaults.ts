import { DEFAULT_EXPORT_DPI, DEFAULT_PAGE } from './dimensions';
import type { Settings } from './types';

/** Valores de fábrica. */
export const DEFAULT_SETTINGS: Settings = {
  page: DEFAULT_PAGE,
  exportDpi: DEFAULT_EXPORT_DPI,
  perPage: 1,
  count: 30,
  qrCm: 1.8,
  gapMm: 1,
  fit: 'contain',
  cardSet: null,
  cutLines: true,
};
