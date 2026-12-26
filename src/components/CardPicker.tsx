import { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import CardFace from './CardFace';
import { CARDS, getCard, placeCard, searchCards } from '../lib/cards';
import { getCardRatio } from '../lib/cardSets';
import { analyzeRepeats } from '../lib/rules';
import type { CardSetId, Table } from '../lib/types';

interface CardPickerProps {
  table: Table;
  index: number;
  cardSet: CardSetId | null;
  /** Las demás tablas del juego, para avisar si el cambio repetiría una forma de ganar. */
  others?: readonly Table[];
  onChoose: (table: Table) => void;
  onClose: () => void;
}

/** Ventana para elegir qué carta va en una posición. */
export default function CardPicker({ table, index, cardSet, others = [], onChoose, onClose }: CardPickerProps) {
  const [query, setQuery] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);

  /** Formas de ganar que quedarían repetidas con cada carta. */
  const repeats = useMemo(
    () => CARDS.map((c) => (others.length ? (analyzeRepeats([placeCard(table, index, c.id), ...others]).perTable[0] ?? 0) : 0)),
    [table, index, others],
  );
  const found = searchCards(query);

  return (
    <dialog
      ref={dialog}
      onCancel={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto h-[85vh] w-[min(60rem,94vw)] rounded-xl border border-slate-700 bg-slate-900 p-0 text-slate-200 backdrop:bg-black/70"
    >
      <div className="flex h-full flex-col">
        <header className="flex flex-none items-center gap-3 border-b border-slate-800 p-3">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-sm font-semibold">Cambiar {getCard(table[index]).name}</h2>
            <p className="text-[11px] text-slate-400">Posición {index + 1}. Si eliges una carta que ya está en la tabla, cambian de lugar.</p>
          </div>
          <button type="button" onClick={onClose} title="Cerrar" className="flex-none rounded p-2 hover:bg-slate-800">
            <X size={18} />
          </button>
        </header>
        <div className="flex-none p-3">
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busca por nombre o número"
            aria-label="Buscar carta"
            className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-base focus:border-amber-500 focus:outline-none"
          />
        </div>
        <div className="panel-scroll grid flex-1 auto-rows-max grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-3 overflow-y-auto p-3 pt-0">
          {found.map(({ id, name }) => {
            const at = table.indexOf(id);
            const current = at === index;
            const repeated = repeats[id - 1];
            return (
              <button
                key={id}
                type="button"
                disabled={current}
                onClick={() => onChoose(placeCard(table, index, id))}
                className={`rounded-md p-1 text-left text-[11px] transition ${current ? 'bg-amber-500/20 ring-2 ring-amber-500' : 'hover:bg-slate-800'}`}
              >
                <div className="w-full" style={{ aspectRatio: getCardRatio(cardSet) ?? 2 / 3 }}>
                  <CardFace id={id} cardSet={cardSet} />
                </div>
                <div className="mt-1 truncate">
                  {id}. {name}
                </div>
                {current && <div className="text-amber-300">Aquí está</div>}
                {!current && at >= 0 && <div className="text-cyan-300">Cambia con la {at + 1}</div>}
                {!current && repeated > 0 && <div className="text-red-300">Repite {repeated}</div>}
              </button>
            );
          })}
          {found.length === 0 && <p className="col-span-full text-sm text-slate-400">Ninguna carta coincide.</p>}
        </div>
      </div>
    </dialog>
  );
}
