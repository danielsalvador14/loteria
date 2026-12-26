import { useState, type FormEvent } from 'react';
import { ImageOff, Images } from 'lucide-react';
import { Section, TextField } from './ui';
import { countMissing, DEFAULT_CARD_SET, isCardSetId } from '../lib/cardSets';
import type { CardSetId } from '../lib/types';

interface CardSetSectionProps {
  cardSet: CardSetId | null;
  onCardSet: (set: CardSetId | null) => void;
}

const buttonCls = 'flex items-center justify-center gap-1.5 rounded-md border border-slate-700 px-2 py-1.5 text-xs hover:bg-slate-800';

/** Carga un conjunto de imágenes por su nombre. Mientras no se cargue ninguno, las cartas van sin imagen. */
export default function CardSetSection({ cardSet, onCardSet }: CardSetSectionProps) {
  const [name, setName] = useState<string>(cardSet ?? DEFAULT_CARD_SET);
  const [error, setError] = useState('');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const id = name.trim().toLowerCase();
    if (!isCardSetId(id)) return setError(`No existe el conjunto «${name.trim()}».`);
    setError('');
    onCardSet(id);
  };

  const missing = cardSet ? countMissing(cardSet) : 0;
  const status = !cardSet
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
        <div className="flex gap-2">
          <button type="submit" className={`${buttonCls} flex-1`}>
            <Images size={14} /> Cargar cartas
          </button>
          {cardSet && (
            <button type="button" onClick={() => onCardSet(null)} className={buttonCls}>
              <ImageOff size={14} /> Quitar imágenes
            </button>
          )}
        </div>
      </form>
    </Section>
  );
}
