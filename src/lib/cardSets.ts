import BACKGROUNDS from './cardBackgrounds.json';
import { CARDS, plain } from './cards';
import type { CardSetChoice, CardSetId } from './types';

interface CardSet {
  /** La imagen ya trae número y nombre: la app no los agrega. */
  labeled: boolean;
}

/** Conjuntos de imágenes: cada uno es una carpeta de `public/` con el mismo nombre. */
const SETS: Record<CardSetId, CardSet> = {
  cartas_ejemplo: { labeled: false },
  original: { labeled: true },
};

export const DEFAULT_CARD_SET: CardSetId = 'cartas_ejemplo';

export const isCardSetId = (v: unknown): v is CardSetId => typeof v === 'string' && Object.hasOwn(SETS, v);

const BY_SLUG = new Map(CARDS.map((c) => [plain(c.name).replaceAll(' ', '-'), c.id]));

/** Carta de un archivo: manda el nombre (`30-el-camaron.webp`); el número solo cuenta si va solo (`30.webp`). */
function cardOfFile(file: string): number | undefined {
  const [, number, slug] = /^(\d*)-?(.*)\.\w+$/.exec(file) ?? [];
  return slug ? BY_SLUG.get(slug) : Number(number);
}

export interface CardImage {
  url: string;
  /** Fondo CSS que continúa las orillas de la imagen; undefined si falta correr `scripts/fondos.py`. */
  background: string | undefined;
}

/** Mitad izquierda y mitad derecha, cada una con los colores de su orilla de arriba a abajo. */
function toBackground([left, right]: string[][]): string {
  const half = (colors: string[], side: string) => `linear-gradient(to bottom, ${colors.join(', ')}) ${side} / 50.5% 100% no-repeat`;
  return `${half(left, 'left')}, ${half(right, 'right')}`;
}

function imagesOf(set: CardSetId): ReadonlyMap<number | undefined, CardImage> {
  const edges: Record<string, string[][] | undefined> = BACKGROUNDS[set];
  return new Map(
    __CARD_FILES__[set].map((file) => {
      const colors = edges[file];
      return [cardOfFile(file), { url: `${import.meta.env.BASE_URL}${set}/${file}`, background: colors && toBackground(colors) }];
    }),
  );
}

const IMAGES: Record<CardSetId, ReadonlyMap<number | undefined, CardImage>> = {
  cartas_ejemplo: imagesOf('cartas_ejemplo'),
  original: imagesOf('original'),
};

/** Imagen de la carta, o undefined si se eligió no usar imágenes o al conjunto le falta esa carta. */
export const getCardImage = (set: CardSetChoice, id: number): CardImage | undefined => (set === 'none' ? undefined : IMAGES[set].get(id));
export const isLabeled = (set: CardSetChoice): boolean => set !== 'none' && SETS[set].labeled;
export const countMissing = (set: CardSetId): number => CARDS.filter((c) => !getCardImage(set, c.id)).length;
