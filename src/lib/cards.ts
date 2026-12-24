import type { Table } from './types';

/** Nombres en orden: el índice 0 es la carta 1. */
const NAMES = [
  'El Gallo', 'El Diablito', 'La Dama', 'El Catrín', 'El Paraguas', 'La Sirena', 'La Escalera', 'La Botella', 'El Barril', 'El Árbol',
  'El Melón', 'El Valiente', 'El Gorrito', 'La Muerte', 'La Pera', 'La Bandera', 'El Bandolón', 'El Violoncello', 'La Garza', 'El Pájaro',
  'La Mano', 'La Bota', 'La Luna', 'El Cotorro', 'El Borracho', 'El Negrito', 'El Corazón', 'La Sandía', 'El Tambor', 'El Camarón',
  'Las Jaras', 'El Músico', 'La Araña', 'El Soldado', 'La Estrella', 'El Cazo', 'El Mundo', 'El Apache', 'El Nopal', 'El Alacrán',
  'La Rosa', 'La Calavera', 'La Campana', 'El Cantarito', 'El Venado', 'El Sol', 'La Corona', 'La Chalupa', 'El Pino', 'El Pescado',
  'La Palma', 'La Maceta', 'El Arpa', 'La Rana',
] as const;

export interface Card {
  id: number;
  name: string;
  /** URL de la imagen, o undefined si todavía no está en `src/assets/cartas/`. */
  image: string | undefined;
}

// Vite resuelve la lista al compilar: basta con copiar los archivos en la carpeta.
const FILES = import.meta.glob<string>('../assets/cartas/*.{png,jpg,jpeg,webp,avif,svg}', { eager: true, query: '?url', import: 'default' });

const IMAGES = new Map<number, string>();
for (const [path, url] of Object.entries(FILES)) {
  const number = /\/0*(\d+)[^/]*$/.exec(path)?.[1];
  if (number) IMAGES.set(Number(number), url);
}

export const CARDS: readonly Card[] = NAMES.map((name, i) => ({ id: i + 1, name, image: IMAGES.get(i + 1) }));
export const CARD_COUNT = CARDS.length;
export const TABLE_SIZE = 16;
export const MISSING_IMAGES = CARDS.filter((c) => !c.image).length;

export const getCard = (id: number): Card => CARDS[id - 1];

/** Valida una tabla que viene de fuera: 16 cartas existentes y distintas. */
export function isTable(v: unknown): v is Table {
  return (
    Array.isArray(v) &&
    v.length === TABLE_SIZE &&
    v.every((n) => Number.isInteger(n) && n >= 1 && n <= CARD_COUNT) &&
    new Set(v).size === TABLE_SIZE
  );
}

/** Pone una carta en una posición. Si ya estaba en la tabla, intercambia los lugares: nunca se repite. */
export function placeCard(table: Table, index: number, card: number): Table {
  const next = [...table];
  const from = next.indexOf(card);
  if (from >= 0) next[from] = next[index];
  next[index] = card;
  return next;
}

const plain = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Busca por número exacto o por nombre, sin importar acentos. */
export function searchCards(query: string): readonly Card[] {
  const q = plain(query.trim());
  if (!q) return CARDS;
  if (/^\d+$/.test(q)) return CARDS.filter((c) => c.id === Number(q));
  return CARDS.filter((c) => plain(c.name).includes(q));
}
