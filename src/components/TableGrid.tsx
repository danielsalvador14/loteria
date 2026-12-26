import CardFace from './CardFace';
import { getCard } from '../lib/cards';
import type { CardBorder, CardFit, CardSetChoice, Table } from '../lib/types';

interface TableGridProps {
  table: Table;
  gap: string;
  cardSet: CardSetChoice;
  fit?: CardFit;
  border?: CardBorder;
  /** Si se indica, cada carta es un botón para cambiarla. */
  onPick?: (index: number) => void;
}

/** Grosor CSS: la línea doble necesita más ancho para que se distingan sus dos trazos. */
const borderWidth = ({ style, widthMm }: CardBorder): string => `${style === 'double' ? Math.max(0.9, widthMm * 2) : widthMm}mm`;

/** Las 16 cartas en 4 × 4: el índice 0 es la posición 1 y el 15 la posición 16. */
export default function TableGrid({ table, gap, cardSet, fit, border, onPick }: TableGridProps) {
  const radius = border && `${border.radiusMm}mm`;
  // Va encima de la carta: así los huecos de guiones y puntos dejan ver el dibujo y no el papel
  const line = border && border.style !== 'none' && (
    <div className="pointer-events-none absolute inset-0" style={{ border: `${borderWidth(border)} ${border.style} ${border.color}`, borderRadius: radius }} />
  );
  return (
    <div className="grid h-full w-full" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gridTemplateRows: 'repeat(4, minmax(0, 1fr))', gap }}>
      {table.map((id, i) =>
        onPick ? (
          <button
            key={i}
            type="button"
            title={`Cambiar ${getCard(id).name} (posición ${i + 1})`}
            onClick={() => onPick(i)}
            style={{ borderRadius: radius }}
            className="card-button relative block min-h-0 min-w-0 cursor-pointer overflow-hidden"
          >
            <CardFace id={id} cardSet={cardSet} fit={fit} />
            {line}
          </button>
        ) : (
          <div key={i} style={{ borderRadius: radius }} className="relative min-h-0 min-w-0 overflow-hidden">
            <CardFace id={id} cardSet={cardSet} fit={fit} />
            {line}
          </div>
        ),
      )}
    </div>
  );
}
