import { isTable } from './cards';
import { isCardSetId } from './cardSets';
import { BORDER_LIMITS, DEFAULT_SETTINGS } from './defaults';
import { isExportDpi, QR_LIMITS, sanitizePage } from './dimensions';
import { MAX_TABLES } from './generator';
import type { BorderStyle, CardBorder, GameTable, SetRef, Settings } from './types';

export const CONFIG_APP = 'loteria';
export const CONFIG_VERSION = 2;

type UnknownRecord = Record<string, unknown>;

const isRecord = (v: unknown): v is UnknownRecord => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, min: number, max: number, def: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def;

const BORDER_STYLES: readonly unknown[] = ['none', 'solid', 'double', 'dashed', 'dotted'] satisfies BorderStyle[];
const isBorderStyle = (v: unknown): v is BorderStyle => BORDER_STYLES.includes(v);

function normalizeBorder(raw: unknown): CardBorder {
  const D = DEFAULT_SETTINGS.border;
  const b = isRecord(raw) ? raw : {};
  return {
    style: isBorderStyle(b.style) ? b.style : D.style,
    widthMm: num(b.widthMm, BORDER_LIMITS.minWidth, BORDER_LIMITS.maxWidth, D.widthMm),
    color: typeof b.color === 'string' && /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : D.color,
    radiusMm: num(b.radiusMm, 0, BORDER_LIMITS.maxRadius, D.radiusMm),
  };
}

/** Completa con valores por defecto y corrige datos inválidos (sirve para versiones viejas o futuras). */
export function normalizeSettings(raw: unknown): Settings {
  const D = DEFAULT_SETTINGS;
  const s = isRecord(raw) ? raw : {};
  return {
    page: sanitizePage(isRecord(s.page) ? s.page : {}),
    exportDpi: isExportDpi(s.exportDpi) ? s.exportDpi : D.exportDpi,
    perPage: s.perPage === 1 || s.perPage === 2 || s.perPage === 4 ? s.perPage : D.perPage,
    count: Math.round(num(s.count, 1, MAX_TABLES, D.count)),
    qrCm: num(s.qrCm, QR_LIMITS.min, QR_LIMITS.max, D.qrCm),
    gapMm: num(s.gapMm, 0, 5, D.gapMm),
    fit: s.fit === 'contain' || s.fit === 'cover' ? s.fit : D.fit,
    cardSet: s.cardSet === 'none' || isCardSetId(s.cardSet) ? s.cardSet : D.cardSet,
    border: normalizeBorder(s.border),
    cutLines: typeof s.cutLines === 'boolean' ? s.cutLines : D.cutLines,
  };
}

const isInt = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

const isParts = (v: unknown, count: number): boolean =>
  v === undefined || (Array.isArray(v) && v.length > 1 && v.every((n) => isInt(n, 1, MAX_TABLES)) && v.reduce((a, b) => a + b, 0) === count);

export const isSetRef = (v: unknown): v is SetRef =>
  isRecord(v) && isInt(v.seed, 0, 0xffffffff) && isInt(v.count, 1, MAX_TABLES) && isInt(v.number, 0, v.count) && isParts(v.parts, v.count);

/** Acepta también las tablas de la versión 1, que eran solo la lista de cartas. */
function normalizeTable(raw: unknown): GameTable | null {
  if (isTable(raw)) return { cards: raw, ref: null, edited: false };
  if (!isRecord(raw) || !isTable(raw.cards)) return null;
  return { cards: raw.cards, ref: isSetRef(raw.ref) ? raw.ref : null, edited: raw.edited === true };
}

/** Descarta las tablas inválidas (cartas repetidas, inexistentes o incompletas). */
export const normalizeTables = (raw: unknown): GameTable[] =>
  Array.isArray(raw) ? raw.map(normalizeTable).filter((t) => t !== null).slice(0, MAX_TABLES) : [];

export interface GameFile {
  settings: Settings;
  tables: GameTable[];
}

/** Lee un archivo de juego o lanza un Error con mensaje para el usuario. */
export function parseConfig(raw: string): GameFile {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  if (!isRecord(data) || data.app !== CONFIG_APP || !isRecord(data.settings)) {
    throw new Error('Este archivo no es un juego de Lotería.');
  }
  return { settings: normalizeSettings(data.settings), tables: normalizeTables(data.tables) };
}

export function downloadConfig({ settings, tables }: GameFile): void {
  const file = { app: CONFIG_APP, version: CONFIG_VERSION, exportedAt: new Date().toISOString(), settings, tables };
  const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${CONFIG_APP}-${tables.length}-tablas.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
