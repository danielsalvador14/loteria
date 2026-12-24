import { getCard } from '../lib/cards';
import type { CardFit } from '../lib/types';

interface CardFaceProps {
  id: number;
  fit?: CardFit;
}

/** Una carta: su imagen tal cual o, si todavía no existe, una provisional con número y nombre. */
export default function CardFace({ id, fit = 'contain' }: CardFaceProps) {
  const card = getCard(id);
  if (card.image) return <img src={card.image} alt={`${card.id}. ${card.name}`} draggable={false} className="block h-full w-full" style={{ objectFit: fit }} />;
  return (
    <div className="h-full w-full" style={{ containerType: 'size' }}>
      <div className="flex h-full w-full flex-col justify-between border border-slate-400 bg-amber-50 text-center text-slate-800" style={{ padding: '5cqmin' }}>
        <span className="text-left font-display font-bold leading-none" style={{ fontSize: '26cqmin' }}>
          {card.id}
        </span>
        <span className="font-display font-semibold uppercase leading-tight" style={{ fontSize: '14cqmin' }}>
          {card.name}
        </span>
      </div>
    </div>
  );
}
