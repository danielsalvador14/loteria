import { Fragment, useEffect, useRef } from 'react';
import TableGrid from './TableGrid';
import type { CardSetChoice, Table } from '../lib/types';

export interface GalleryItem {
  /** Número de la tabla en su juego; 0 si se agregó después. */
  number: number;
  table: Table;
  edited: boolean;
  /** Título del grupo que empieza en esta tabla (el juego original o una expansión). */
  heading?: string;
}

interface SetGalleryProps {
  items: readonly GalleryItem[];
  cardSet: CardSetChoice;
  /** Número de la tabla del QR. */
  scanned: number;
  /** Número de la última tabla que se vio: la galería se abre a su altura. */
  current: number;
  onOpen: (number: number) => void;
}

/** Todas las tablas del juego en miniatura; al tocar una se abre. */
export default function SetGallery({ items, cardSet, scanned, current, onOpen }: SetGalleryProps) {
  const currentRef = useRef<HTMLButtonElement>(null);

  // Con llaves: en navegadores recientes scrollIntoView devuelve una promesa y React la tomaría como limpieza
  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'center' });
  }, []);

  return (
    <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-3">
      {items.map(({ number, table, edited, heading }) => {
        const name = number === 0 ? 'Tabla extra' : `Tabla ${number}`;
        const isScanned = number === scanned;
        return (
          <Fragment key={number}>
            {heading && <h2 className="col-span-full pt-2 text-sm font-semibold text-slate-100">{heading}</h2>}
            <button
              ref={number === current ? currentRef : undefined}
              type="button"
              aria-label={`Ver ${name}${isScanned ? ', la que escaneaste' : ''}`}
              onClick={() => onOpen(number)}
              className={`min-w-0 rounded-lg p-1.5 text-left ${isScanned ? 'bg-amber-500/20 ring-2 ring-amber-500' : 'bg-slate-900 hover:bg-slate-800'}`}
            >
              {/* Las miniaturas fuera de la pantalla no se dibujan: con 100 tablas son 1600 cartas */}
              <div className="aspect-[2/3] w-full rounded bg-white p-1" style={{ contentVisibility: 'auto' }}>
                <TableGrid table={table} gap="2px" cardSet={cardSet} />
              </div>
              <div className="mt-1 flex flex-wrap justify-between gap-x-2 text-xs">
                <span className="font-semibold">{name}</span>
                {isScanned && <span className="text-amber-300">Escaneada</span>}
                {edited && number !== 0 && <span className="text-cyan-300">Editada</span>}
              </div>
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}
