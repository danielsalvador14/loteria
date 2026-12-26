import { generateTables, tableStream } from './generator';
import type { GameTable, SetRef, Table } from './types';

/**
 * Versión del generador que va en el QR. Con la misma semilla debe salir siempre el mismo juego: si cambia
 * algo del resultado (generator.ts, las formas de ganar de rules.ts o `seededRng`), hay que subirla y
 * conservar el generador anterior para leer los QR ya impresos.
 */
export const SEED_VERSION = 1;

/** Números al azar que dependen solo de la semilla (mulberry32). */
function seededRng(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Cuántas tablas tiene el juego original y cuántas agregó cada expansión. */
export const partsOf = (ref: SetRef): readonly number[] => ref.parts ?? [ref.count];

/** De qué expansión es una tabla, desde 1; 0 si es del juego original o se agregó a mano. */
export function expansionOf(ref: SetRef): number {
  let last = 0;
  return Math.max(0, partsOf(ref).findIndex((size) => ref.number <= (last += size)));
}

/**
 * El mismo juego con `extra` tablas más. No hace falta otra semilla: las tablas salen en orden y cada una evita
 * a las anteriores, así que al pedir más salen las mismas del principio y después las nuevas.
 */
export const expandRef = (ref: SetRef, extra: number): SetRef => ({ ...ref, count: ref.count + extra, parts: [...partsOf(ref), extra] });

/** Une las tablas de un juego con su semilla y su número. */
export const toGame = (tables: readonly Table[], ref: SetRef): GameTable[] =>
  tables.map((cards, i) => ({ cards, ref: { ...ref, number: i + 1 }, edited: false }));

/** Juego nuevo de `count` tablas con una semilla al azar. */
export function createGame(count: number): GameTable[] {
  const [seed] = crypto.getRandomValues(new Uint32Array(1));
  return toGame(generateTables(count, [], seededRng(seed)), { seed, count, number: 1 });
}

/** Tabla nueva que no estaba en el juego: conoce su semilla, pero va con el número 0. */
export function createExtra(game: readonly GameTable[]): GameTable {
  const [cards] = generateTables(1, game.map((t) => t.cards));
  const ref = game.find((t) => t.ref)?.ref;
  return { cards, ref: ref ? { ...ref, number: 0 } : null, edited: true };
}

/** Rehace el juego de una semilla sin congelar la pantalla; null si se cancela. */
export async function rebuildSet({ seed, count }: SetRef, signal: AbortSignal): Promise<Table[] | null> {
  const stream = tableStream([], seededRng(seed));
  const tables: Table[] = [];
  while (tables.length < count) {
    await new Promise((r) => setTimeout(r));
    if (signal.aborted) return null;
    tables.push(stream.next().value);
  }
  return tables;
}
