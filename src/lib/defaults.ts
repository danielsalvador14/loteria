import { DEFAULT_EXPORT_DPI, DEFAULT_PAGE } from './dimensions';
import type { Settings } from './types';

/** Límites del borde de las cartas, en mm. */
export const BORDER_LIMITS = { minWidth: 0.2, maxWidth: 1.5, maxRadius: 5 };

/** Valores de fábrica. */
export const DEFAULT_SETTINGS: Settings = {
  page: DEFAULT_PAGE,
  exportDpi: DEFAULT_EXPORT_DPI,
  perPage: 1,
  count: 30,
  qrCm: 1.8,
  gapMm: 1,
  fit: 'contain',
  cardSet: 'cartas_ejemplo',
  border: { style: 'solid', widthMm: 0.5, color: '#1e293b', radiusMm: 0 },
  cutLines: true,
};
