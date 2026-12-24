import { isTable, TABLE_SIZE } from './cards';
import type { Table } from './types';

// Código de una tabla: 16 letras, una por posición (A = carta 1 … Z = 26, a = 27 … z = 52, 0 = 53, 1 = 54).
// Va tras el # del enlace, así que nunca llega al servidor. No cambies el alfabeto ni la dirección:
// las tablas ya impresas dejarían de funcionar.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz01';

/** Dirección pública; en local el QR también apunta aquí para que el celular pueda abrirlo. */
const PUBLISHED_URL = 'https://danielsalvador14.github.io/loteria/';

export const encodeTable = (table: Table): string => table.map((card) => ALPHABET[card - 1]).join('');

/** Lee el código de un enlace; null si no es una tabla válida. */
export function decodeTable(code: string): Table | null {
  if (code.length !== TABLE_SIZE) return null;
  const table = [...code].map((ch) => ALPHABET.indexOf(ch) + 1);
  return isTable(table) ? table : null;
}

export function tableUrl(table: Table): string {
  const { protocol, origin, pathname } = window.location;
  const isLocal = protocol !== 'https:';
  const base = isLocal ? PUBLISHED_URL : origin + pathname.replace(/index\.html$/, '');
  return `${base}#${encodeTable(table)}`;
}
