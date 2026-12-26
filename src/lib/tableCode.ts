import { isTable, TABLE_SIZE } from './cards';
import { isSetRef } from './config';
import { SEED_VERSION } from './tableSet';
import type { SetRef, Table } from './types';

// Código del enlace: `<tabla>` o `<tabla>-<versión><semilla>-<cuántas son>-<número de esta>`.
//  - tabla: 16 letras, una por posición (A = carta 1 … Z = 26, a = 27 … z = 52, 0 = 53, 1 = 54).
//  - semilla: en base 36; con ella se rehace el juego completo (tableSet.ts). El número 0 es una tabla extra.
// Va tras el #, así que nunca llega al servidor. No cambies el alfabeto, el formato ni la dirección:
// las tablas ya impresas dejarían de funcionar.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz01';

/** Dirección pública; en local el QR también apunta aquí para que el celular pueda abrirlo. */
const PUBLISHED_URL = 'https://danielsalvador14.github.io/loteria/';

export function encodeTable(table: Table, ref: SetRef | null): string {
  const letters = table.map((card) => ALPHABET[card - 1]).join('');
  return ref ? `${letters}-${SEED_VERSION}${ref.seed.toString(36)}-${ref.count}-${ref.number}` : letters;
}

function decodeRef(code: string): SetRef | null {
  const [, version, seed, count, number] = /^-(\d)([0-9a-z]{1,7})-(\d{1,3})-(\d{1,3})$/.exec(code) ?? [];
  if (Number(version) !== SEED_VERSION) return null;
  const ref = { seed: parseInt(seed, 36), count: Number(count), number: Number(number) };
  return isSetRef(ref) ? ref : null;
}

export interface DecodedTable {
  table: Table;
  /** null en los QR anteriores a la semilla o si esa parte no se entiende: la tabla se abre igual. */
  ref: SetRef | null;
}

/** Lee el código de un enlace; null si no es una tabla válida. */
export function decodeTable(code: string): DecodedTable | null {
  const table = [...code.slice(0, TABLE_SIZE)].map((ch) => ALPHABET.indexOf(ch) + 1);
  return isTable(table) ? { table, ref: decodeRef(code.slice(TABLE_SIZE)) } : null;
}

export function tableUrl(table: Table, ref: SetRef | null): string {
  const { protocol, origin, pathname } = window.location;
  const isLocal = protocol !== 'https:';
  const base = isLocal ? PUBLISHED_URL : origin + pathname.replace(/index\.html$/, '');
  return `${base}#${encodeTable(table, ref)}`;
}
