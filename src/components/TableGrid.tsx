import CardFace from './CardFace';
import { getCard } from '../lib/cards';
import type { CardFit, CardSetId, Table } from '../lib/types';

interface TableGridProps {
  table: Table;
  gap: string;
  cardSet: CardSetId | null;
  fit?: CardFit;
  /** Si se indica, cada carta es un botón para cambiarla. */
  onPick?: (index: number) => void;
}

/** Las 16 cartas en 4 × 4: el índice 0 es la posición 1 y el 15 la posición 16. */
export default function TableGrid({ table, gap, cardSet, fit, onPick }: TableGridProps) {
  return (
    <div className="grid h-full w-full" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gridTemplateRows: 'repeat(4, minmax(0, 1fr))', gap }}>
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
  );
}
