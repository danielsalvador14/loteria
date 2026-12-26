import { CARDS, plain } from './cards';
import type { CardSetId } from './types';

interface CardSet {
  /** La imagen ya trae número y nombre: la app no los agrega. */
  labeled: boolean;
  /** Ancho entre alto de sus imágenes; la cuadrícula lo usa para no dejar huecos. */
  ratio: number;
}

/** Conjuntos de imágenes: cada uno es una carpeta de `public/` con el mismo nombre. */
const SETS: Record<CardSetId, CardSet> = {
  cartas_ejemplo: { labeled: false, ratio: 1000 / 1500 },
  original: { labeled: true, ratio: 768 / 1376 },
};

export const DEFAULT_CARD_SET: CardSetId = 'cartas_ejemplo';

export const isCardSetId = (v: unknown): v is CardSetId => typeof v === 'string' && Object.hasOwn(SETS, v);

const BY_SLUG = new Map(CARDS.map((c) => [plain(c.name).replaceAll(' ', '-'), c.id]));

/** Carta de un archivo: manda el nombre (`30-el-camaron.webp`); el número solo cuenta si va solo (`30.webp`). */
function cardOfFile(file: string): number | undefined {
  const [, number, slug] = /^(\d*)-?(.*)\.\w+$/.exec(file) ?? [];
  return slug ? BY_SLUG.get(slug) : Number(number);
}

const imagesOf = (set: CardSetId): ReadonlyMap<number | undefined, string> =>
  new Map(__CARD_FILES__[set].map((file) => [cardOfFile(file), `${import.meta.env.BASE_URL}${set}/${file}`]));

const IMAGES: Record<CardSetId, ReadonlyMap<number | undefined, string>> = {
  cartas_ejemplo: imagesOf('cartas_ejemplo'),
  original: imagesOf('original'),
};

/** URL de la imagen, o undefined si no hay conjunto cargado o le falta esa carta. */
export const getCardImage = (set: CardSetId | null, id: number): string | undefined => (set ? IMAGES[set].get(id) : undefined);
export const isLabeled = (set: CardSetId | null): boolean => set !== null && SETS[set].labeled;
/** Proporción de las cartas, o null sin imágenes: la carta provisional se adapta a cualquier casilla. */
export const getCardRatio = (set: CardSetId | null): number | null => (set ? SETS[set].ratio : null);
export const countMissing = (set: CardSetId): number => CARDS.filter((c) => !getCardImage(set, c.id)).length;
