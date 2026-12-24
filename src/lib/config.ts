import { DEFAULT_SETTINGS } from './defaults';
import { isExportDpi, sanitizePage } from './dimensions';
import type { Settings } from './types';

export const CONFIG_APP = 'loteria';
export const CONFIG_VERSION = 1;

type UnknownRecord = Record<string, unknown>;

const isRecord = (v: unknown): v is UnknownRecord => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown, max: number, def: string): string => (typeof v === 'string' ? v.slice(0, max) : def);
const hex = (v: unknown, def: string): string => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : def);

/** Completa con valores por defecto y corrige datos inválidos (sirve para versiones viejas o futuras). */
export function normalizeSettings(raw: unknown): Settings {
  const D = DEFAULT_SETTINGS;
  const s = isRecord(raw) ? raw : {};
  return {
    page: sanitizePage(isRecord(s.page) ? s.page : {}),
    exportDpi: isExportDpi(s.exportDpi) ? s.exportDpi : D.exportDpi,
    title: text(s.title, 80, D.title),
    pageBg: hex(s.pageBg, D.pageBg),
    textColor: hex(s.textColor, D.textColor),
  };
}

/** Lee un archivo de configuración o lanza un Error con mensaje para el usuario. */
export function parseConfig(raw: string): Settings {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  if (!isRecord(data) || data.app !== CONFIG_APP || !isRecord(data.settings)) {
    throw new Error('Este archivo no es una configuración de esta aplicación.');
  }
  return normalizeSettings(data.settings);
}

export function downloadConfig(settings: Settings): void {
  const file = { app: CONFIG_APP, version: CONFIG_VERSION, exportedAt: new Date().toISOString(), settings };
  const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${CONFIG_APP}-config.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
