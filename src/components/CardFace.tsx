import { getCard } from '../lib/cards';
import { getCardImage, isLabeled } from '../lib/cardSets';
import type { CardFit, CardSetId } from '../lib/types';

interface CardFaceProps {
  id: number;
  cardSet: CardSetId | null;
  fit?: CardFit;
}

/** Sombra detrás del texto para que se lea sobre cualquier dibujo. */
const TEXT_SHADOW = '0 0 2cqmin rgb(0 0 0 / 0.9), 0 0.6cqmin 1.2cqmin rgb(0 0 0 / 0.8)';

/** Una carta. Si la imagen no trae número y nombre, van encima; sin imagen, sale una provisional. */
export default function CardFace({ id, cardSet, fit = 'contain' }: CardFaceProps) {
  const card = getCard(id);
  const src = getCardImage(cardSet, id);
  const image = src && <img src={src} alt={`${card.id}. ${card.name}`} draggable={false} className="block h-full w-full" style={{ objectFit: fit }} />;
  if (image && isLabeled(cardSet)) return image;
  if (image) {
    return (
      <div className="relative h-full w-full overflow-hidden font-display text-white" style={{ containerType: 'size', textShadow: TEXT_SHADOW }}>
        {image}
        <span className="absolute font-bold leading-none" style={{ top: '5cqmin', left: '6cqmin', fontSize: '17cqmin' }}>
          {card.id}
        </span>
        <span
          className="absolute inset-x-0 bottom-0 text-center font-semibold uppercase leading-tight"
          style={{ padding: '14cqmin 3cqmin 5cqmin', fontSize: '14cqmin', backgroundImage: 'linear-gradient(to top, rgb(0 0 0 / 0.65), rgb(0 0 0 / 0))' }}
        >
          {card.name}
        </span>
      </div>
    );
  }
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
