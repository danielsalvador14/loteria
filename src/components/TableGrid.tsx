import CardFace from './CardFace';
import { getCard } from '../lib/cards';
import { getCardRatio } from '../lib/cardSets';
import type { CardFit, CardSetId, Table } from '../lib/types';

interface TableGridProps {
  table: Table;
  gap: string;
  cardSet: CardSetId | null;
  fit?: CardFit;
  /** Si se indica, cada carta es un botón para cambiarla. */
  onPick?: (index: number) => void;
}

/**
 * Las 16 cartas en 4 × 4: el índice 0 es la posición 1 y el 15 la posición 16.
 * Con imágenes completas, las casillas toman la proporción de la carta y la cuadrícula se centra:
 * entre cartas solo queda `gap`. Si no, las casillas llenan todo el espacio.
 */
export default function TableGrid({ table, gap, cardSet, fit, onPick }: TableGridProps) {
  const ratio = fit === 'cover' ? null : getCardRatio(cardSet);
  // El ancho de carta más grande con el que caben 4 a lo ancho y 4 a lo alto
  const cardW = `min((100cqw - 3 * ${gap}) / 4, (100cqh - 3 * ${gap}) / 4 * ${ratio})`;
  const tracks = ratio
    ? { gridTemplateColumns: `repeat(4, ${cardW})`, gridTemplateRows: `repeat(4, calc(${cardW} / ${ratio}))` }
    : { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gridTemplateRows: 'repeat(4, minmax(0, 1fr))' };
  return (
    <div className="h-full w-full" style={{ containerType: 'size' }}>
      <div className="grid h-full w-full place-content-center" style={{ ...tracks, gap }}>
        {table.map((id, i) =>
          onPick ? (
            <button
              key={i}
              type="button"
              title={`Cambiar ${getCard(id).name} (posición ${i + 1})`}
              onClick={() => onPick(i)}
              className="card-button block min-h-0 min-w-0 cursor-pointer overflow-hidden"
            >
              <CardFace id={id} cardSet={cardSet} fit={fit} />
            </button>
          ) : (
            <div key={i} className="min-h-0 min-w-0 overflow-hidden">
              <CardFace id={id} cardSet={cardSet} fit={fit} />
            </div>
          ),
        )}
      </div>
    </div>
  );
}
