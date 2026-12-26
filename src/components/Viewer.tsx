import { useState } from 'react';
import { Check, Pencil, Plus } from 'lucide-react';
import CardPicker from './CardPicker';
import TableGrid from './TableGrid';
import { getCardRatio } from '../lib/cardSets';
import { MAX_TABLES } from '../lib/generator';
import { loadSettings, loadTables, saveTables } from '../lib/storage';
import { encodeTable } from '../lib/tableCode';
import type { Table } from '../lib/types';

interface ViewerProps {
  /** null si el código del enlace no es válido. */
  table: Table | null;
  /** Va al generador; `added` indica que se acaba de agregar esta tabla. */
  onHome: (added: boolean) => void;
}

const buttonCls = 'flex items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-semibold';

/** Página que abre el QR: muestra la tabla impresa y permite editar una copia. Pensada para celular. */
export default function Viewer({ table: printed, onHome }: ViewerProps) {
  const [table, setTable] = useState(printed);
  const [editing, setEditing] = useState(false);
  const [picking, setPicking] = useState<number | null>(null);
  // En el celular de quien escanea no hay nada guardado: se ve sin imágenes
  const [{ cardSet }] = useState(loadSettings);
  const [error, setError] = useState('');

  if (!table) {
    return (
      <main className="mx-auto max-w-md space-y-4 p-8 text-center">
        <h1 className="font-display text-2xl font-bold text-amber-400">Esta tabla no existe</h1>
        <p className="text-sm text-slate-300">El enlace está incompleto o dañado. Vuelve a escanear el QR.</p>
        <button type="button" onClick={() => onHome(false)} className={`${buttonCls} mx-auto bg-amber-500 text-slate-950`}>
          Ir al generador
        </button>
      </main>
    );
  }

  const change = (next: Table) => {
    setTable(next);
    setPicking(null);
    // El enlace siempre corresponde a la tabla que se ve, para poder compartirla
    window.history.replaceState(null, '', `#${encodeTable(next)}`);
  };

  const addToGame = () => {
    const tables = loadTables();
    if (tables.length >= MAX_TABLES) return setError(`Tu juego ya tiene el máximo de ${MAX_TABLES} tablas.`);
    saveTables([...tables, table]);
    onHome(true);
  };

  return (
    <main className="mx-auto flex min-h-full max-w-xl flex-col gap-4 p-4">
      <header>
        <h1 className="font-display text-2xl font-bold text-amber-400">{editing ? 'Edita tu copia' : 'Tabla de lotería'}</h1>
        <p className="text-sm text-slate-300">{editing ? 'Toca una carta para cambiarla. La tabla impresa no cambia.' : 'Estas son las 16 cartas de la tabla que escaneaste.'}</p>
      </header>
      <div className="w-full rounded-lg bg-white p-2" style={{ aspectRatio: getCardRatio(cardSet) ?? 2 / 3 }}>
        <TableGrid table={table} gap="4px" cardSet={cardSet} onPick={editing ? setPicking : undefined} />
      </div>
      {error && <p className="text-sm text-red-300">{error}</p>}
      {editing ? (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setEditing(false)} className={`${buttonCls} border border-slate-600`}>
            <Check size={16} /> Terminar
          </button>
          <button type="button" onClick={addToGame} className={`${buttonCls} bg-amber-500 text-slate-950`}>
            <Plus size={16} /> Agregar a mi juego
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setEditing(true)} className={`${buttonCls} bg-amber-500 text-slate-950`}>
          <Pencil size={16} /> Editar una copia
        </button>
      )}
      <button type="button" onClick={() => onHome(false)} className="py-2 text-sm text-slate-400 underline">
        Ir al generador de tablas
      </button>
      {picking !== null && <CardPicker table={table} index={picking} cardSet={cardSet} onChoose={change} onClose={() => setPicking(null)} />}
    </main>
  );
}
