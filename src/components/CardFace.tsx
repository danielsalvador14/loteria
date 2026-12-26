import { getCard } from '../lib/cards';
import { getCardImage, isLabeled } from '../lib/cardSets';
import type { CardFit, CardSetId } from '../lib/types';

interface CardFaceProps {
  id: number;
  cardSet: CardSetId | null;
  fit?: CardFit;
}

/** Una carta. Si la imagen no trae número y nombre (o no hay imagen), los pone la app. */
export default function CardFace({ id, cardSet, fit = 'contain' }: CardFaceProps) {
  const card = getCard(id);
  const src = getCardImage(cardSet, id);
  const image = src && <img src={src} alt={`${card.id}. ${card.name}`} draggable={false} className="block h-full w-full" style={{ objectFit: fit }} />;
  if (image && isLabeled(cardSet)) return image;
  return (
    <div className="h-full w-full" style={{ containerType: 'size' }}>
      <div className="flex h-full w-full flex-col justify-between border border-slate-400 bg-amber-50 text-center text-slate-800" style={{ padding: '5cqmin' }}>
        <span className="text-left font-display font-bold leading-none" style={{ fontSize: image ? '16cqmin' : '26cqmin' }}>
          {card.id}
        </span>
        {image && <div className="min-h-0 flex-1" style={{ paddingBlock: '3cqmin' }}>{image}</div>}
        <span className="font-display font-semibold uppercase leading-tight" style={{ fontSize: image ? '12cqmin' : '14cqmin' }}>
          {card.name}
        </span>
      </div>
    </div>
  );
}
