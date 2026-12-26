// Con la misma semilla debe salir siempre el mismo juego: antes de cambiar algo aquí, ver SEED_VERSION en tableSet.ts.
import { CARD_COUNT, TABLE_SIZE } from './cards';
import { WIN_PATTERNS } from './rules';
import type { Table } from './types';

export const MAX_TABLES = 100;

// Peso de cada defecto; se busca la tabla con el menor total.
const COST = {
  /** Misma cuarteta ganadora que otra tabla: empate seguro. */
  win: 10_000,
  /** Misma carta en la misma posición que otra tabla. */
  position: 60,
  /** 3 de 4 cartas de una forma de ganar iguales a las de otra: aumenta los empates. */
  triple: 12,
  /** Carta más usada que las demás. */
  usage: 8,
  /** Cartas en común con otra tabla (se eleva al cuadrado). */
  shared: 1,
};
const TRIES = 6;
const STEPS = 180;

type Rng = () => number;
const PATTERNS = WIN_PATTERNS.map((w) => w.positions.map((p) => p - 1));
const bump = (m: Map<number, number>, k: number): void => void m.set(k, (m.get(k) ?? 0) + 1);

/** Recorre las cuartetas y tercias ganadoras de una tabla como claves numéricas únicas. */
function eachKey(table: Table, onWin: (key: number) => void, onTriple: (key: number) => void): void {
  for (const pattern of PATTERNS) {
    const [a, b, c, d] = pattern.map((i) => table[i]).sort((x, y) => x - y);
    onWin(((a * 64 + b) * 64 + c) * 64 + d);
    onTriple((a * 64 + b) * 64 + c);
    onTriple((a * 64 + b) * 64 + d);
    onTriple((a * 64 + c) * 64 + d);
    onTriple((b * 64 + c) * 64 + d);
  }
}

/** Memoria de lo que ya usan las tablas del juego. */
class Used {
  private wins = new Map<number, number>();
  private triples = new Map<number, number>();
  private positions = new Map<number, number>();
  private sets: Set<number>[] = [];
  readonly usage: number[] = Array<number>(CARD_COUNT + 1).fill(0);

  add(table: Table): void {
    eachKey(table, (k) => bump(this.wins, k), (k) => bump(this.triples, k));
    table.forEach((card, i) => {
      bump(this.positions, card * TABLE_SIZE + i);
      this.usage[card]++;
    });
    this.sets.push(new Set(table));
  }

  cost(table: Table): number {
    let total = 0;
    eachKey(
      table,
      (k) => (total += (this.wins.get(k) ?? 0) * COST.win),
      (k) => (total += (this.triples.get(k) ?? 0) * COST.triple),
    );
    table.forEach((card, i) => {
      total += (this.positions.get(card * TABLE_SIZE + i) ?? 0) * COST.position + this.usage[card] * COST.usage;
    });
    for (const set of this.sets) {
      let shared = 0;
      for (const card of table) if (set.has(card)) shared++;
      total += shared * shared * COST.shared;
    }
    return total;
  }
}

/** 16 cartas al azar, con preferencia por las menos usadas; el resto queda como reemplazo. */
function deal(used: Used, rng: Rng): number[] {
  return Array.from({ length: CARD_COUNT }, (_, i) => ({ card: i + 1, order: used.usage[i + 1] + rng() * 1.5 }))
    .sort((a, b) => a.order - b.order)
    .map((x) => x.card);
}

function buildTable(used: Used, rng: Rng): Table {
  let best: number[] = [];
  let bestCost = Infinity;
  for (let t = 0; t < TRIES; t++) {
    const deck = deal(used, rng);
    // El orden por uso no debe notarse en las posiciones: se barajan las 16 elegidas
    for (let i = TABLE_SIZE - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    let cost = used.cost(deck.slice(0, TABLE_SIZE));
    for (let s = 0; s < STEPS; s++) {
      // Cambia dos posiciones entre sí, o una carta por otra que no está en la tabla
      const i = Math.floor(rng() * TABLE_SIZE);
      const j = Math.floor(rng() * CARD_COUNT);
      [deck[i], deck[j]] = [deck[j], deck[i]];
      const next = used.cost(deck.slice(0, TABLE_SIZE));
      if (next <= cost) cost = next;
      else [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    if (cost < bestCost) {
      bestCost = cost;
      best = deck.slice(0, TABLE_SIZE);
    }
  }
  return best;
}

/** Tablas al azar, sin fin, que se repiten lo menos posible entre sí y con `existing`. */
export function* tableStream(existing: readonly Table[], rng: Rng): Generator<Table, never> {
  const used = new Used();
  existing.forEach((t) => used.add(t));
  while (true) {
    const table = buildTable(used, rng);
    used.add(table);
    yield table;
  }
}

/** Crea `count` tablas con `tableStream`. */
export function generateTables(count: number, existing: readonly Table[] = [], rng: Rng = Math.random): Table[] {
  const stream = tableStream(existing, rng);
  return Array.from({ length: count }, () => stream.next().value);
}
