import { useState, type FormEvent } from 'react';
import { ImageOff, Images, RotateCcw } from 'lucide-react';
import { Section, TextField } from './ui';
import { countMissing, DEFAULT_CARD_SET, isCardSetId } from '../lib/cardSets';
import type { CardSetChoice } from '../lib/types';

interface CardSetSectionProps {
  cardSet: CardSetChoice;
  onCardSet: (set: CardSetChoice) => void;
}

const buttonCls = 'flex items-center justify-center gap-1.5 rounded-md border border-slate-700 px-2 py-1.5 text-xs hover:bg-slate-800';

/** Carga un conjunto de imágenes por su nombre, vuelve a las de ejemplo o quita las imágenes. */
export default function CardSetSection({ cardSet, onCardSet }: CardSetSectionProps) {
  const [name, setName] = useState<string>(cardSet === 'none' ? DEFAULT_CARD_SET : cardSet);
  const [error, setError] = useState('');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const id = name.trim().toLowerCase();
    if (!isCardSetId(id)) return setError(`No existe el conjunto «${name.trim()}».`);
    setError('');
    onCardSet(id);
  };

  const useExample = () => {
    setName(DEFAULT_CARD_SET);
    setError('');
    onCardSet(DEFAULT_CARD_SET);
  };

  const isExample = cardSet === DEFAULT_CARD_SET && name === DEFAULT_CARD_SET;
  const missing = cardSet === 'none' ? 0 : countMissing(cardSet);
  const status =
    cardSet === 'none'
      ? 'Sin imágenes: las cartas muestran su número y nombre.'
      : missing
        ? `Cargado: ${cardSet}. Faltan ${missing} de 54 imágenes: esas cartas salen provisionales.`
        : `Cargado: ${cardSet}.`;

  return (
    <Section>
      <form onSubmit={onSubmit} className="space-y-3">
        <TextField
          label="Conjunto de imágenes"
          value={name}
          onChange={(v) => {
            setName(v);
            setError('');
          }}
          note={error || status}
          tone={error ? 'error' : missing ? 'warn' : 'muted'}
        />
        <div className="grid grid-cols-2 gap-2">
          <button type="submit" className={buttonCls}>
            <Images size={14} /> Cargar cartas
          </button>
          <button type="button" disabled={cardSet === 'none'} onClick={() => onCardSet('none')} className={`${buttonCls} disabled:opacity-40`}>
            <ImageOff size={14} /> Quitar imágenes
          </button>
          {!isExample && (
            <button type="button" onClick={useExample} className={`${buttonCls} col-span-2`}>
              <RotateCcw size={14} /> Volver a las cartas de ejemplo
            </button>
          )}
        </div>
      </form>
    </Section>
  );
}
