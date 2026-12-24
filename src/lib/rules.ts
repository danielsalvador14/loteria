import type { Table } from './types';

// Reglas de «sencilla»: gana quien complete 4 casillas de alguna de estas 20 formas.
// Documentadas en docs/reglas-del-juego.md; si cambian aquí, cambian allá.

export interface WinPattern {
  name: string;
  /** Posiciones 1–16, como en la documentación. */
  positions: readonly [number, number, number, number];
}

export const WIN_PATTERNS: readonly WinPattern[] = [
  ...[1, 5, 9, 13].map((p, i): WinPattern => ({ name: `Fila ${i + 1}`, positions: [p, p + 1, p + 2, p + 3] })),
  ...[1, 2, 3, 4].map((p, i): WinPattern => ({ name: `Columna ${i + 1}`, positions: [p, p + 4, p + 8, p + 12] })),
  { name: 'Diagonal ↘', positions: [1, 6, 11, 16] },
  { name: 'Diagonal ↗', positions: [4, 7, 10, 13] },
  { name: 'Cuatro esquinas', positions: [1, 4, 13, 16] },
  ...[1, 2, 3, 5, 6, 7, 9, 10, 11].map(
    (p): WinPattern => ({ name: p === 6 ? 'Cuadrito del centro' : 'Cuadrito', positions: [p, p + 1, p + 4, p + 5] }),
  ),
];

const byNumber = (a: number, b: number): number => a - b;

/** Las 4 cartas de una forma de ganar, ordenadas: dos tablas empatan si comparten la misma cuarteta. */
export const winningCards = (table: Table, pattern: WinPattern): number[] => pattern.positions.map((p) => table[p - 1]).sort(byNumber);

export interface RepeatedWin {
  cards: number[];
  /** Índices de las tablas que ganan con esas mismas 4 cartas. */
  tables: number[];
}

export interface RepeatReport {
  /** Cuartetas ganadoras que aparecen en 2 o más tablas. */
  wins: RepeatedWin[];
  /** Cuántas cuartetas repetidas tiene cada tabla. */
  perTable: number[];
  /** Veces que una carta vuelve a caer en la misma posición de otra tabla. */
  samePosition: number;
  /** Máximo de cartas en común entre dos tablas. */
  maxShared: number;
}

export function analyzeRepeats(tables: readonly Table[]): RepeatReport {
  const owners = new Map<string, RepeatedWin>();
  tables.forEach((table, t) => {
    for (const pattern of WIN_PATTERNS) {
      const cards = winningCards(table, pattern);
      const key = cards.join('-');
      const entry = owners.get(key);
      if (entry) entry.tables.push(t);
      else owners.set(key, { cards, tables: [t] });
    }
  });
  const wins = [...owners.values()].filter((w) => w.tables.length > 1);
  const perTable = tables.map(() => 0);
  for (const w of wins) for (const t of w.tables) perTable[t]++;

  let samePosition = 0;
  for (let p = 0; p < 16; p++) samePosition += tables.length - new Set(tables.map((t) => t[p])).size;

  let maxShared = 0;
  const sets = tables.map((t) => new Set(t));
  for (let a = 0; a < tables.length; a++)
    for (let b = a + 1; b < tables.length; b++) maxShared = Math.max(maxShared, tables[a].filter((c) => sets[b].has(c)).length);

  return { wins, perTable, samePosition, maxShared };
}
