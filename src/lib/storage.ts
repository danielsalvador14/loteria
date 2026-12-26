import { normalizeSettings, normalizeTables } from './config';
import type { GameTable, Settings } from './types';

const SETTINGS_KEY = 'loteria:v1';
const TABLES_KEY = 'loteria:tablas';
const PANEL_KEY = 'loteria:panelWidth';

/** Lee y parsea JSON de localStorage; null si no existe, no es JSON o no hay almacenamiento. */
function read(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* almacenamiento no disponible o cuota excedida */
  }
}

export const loadSettings = (): Settings => normalizeSettings(read(SETTINGS_KEY));
export const saveSettings = (s: Settings): void => write(SETTINGS_KEY, s);
export const loadTables = (): GameTable[] => normalizeTables(read(TABLES_KEY));
export const saveTables = (t: readonly GameTable[]): void => write(TABLES_KEY, t);
export const savePanelWidth = (w: number): void => write(PANEL_KEY, w);

export function loadPanelWidth(min: number): number {
  const v = read(PANEL_KEY);
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.round(v)) : min;
}
