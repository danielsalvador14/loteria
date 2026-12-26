import { useEffect, useRef, useState } from 'react';
import { CopyPlus } from 'lucide-react';
import { Slider } from './ui';
import { MAX_TABLES } from '../lib/generator';
import { expandRef, rebuildSet } from '../lib/tableSet';
import type { SetRef, Table } from '../lib/types';

interface ExpandSetProps {
  setRef: SetRef;
  /** Hay un juego guardado en este navegador, que se va a reemplazar. */
  hasSaved: boolean;
  /** Recibe el juego ya expandido: las tablas anteriores, iguales, y después las nuevas. */
  onExpand: (tables: readonly Table[], ref: SetRef) => void;
}

const buttonCls = 'flex items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-semibold disabled:opacity-40';

/** Pregunta cuántas tablas más se quieren y las genera con la misma semilla. */
export default function ExpandSet({ setRef, hasSaved, onExpand }: ExpandSetProps) {
  const room = MAX_TABLES - setRef.count;
  const [open, setOpen] = useState(false);
  const [extra, setExtra] = useState(Math.min(30, room));
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController>(null);
  useEffect(() => () => abortRef.current?.abort(), []);

  if (room <= 0) return <p className="text-center text-[11px] text-slate-400">Este juego ya tiene el máximo de {MAX_TABLES} tablas: no se puede expandir.</p>;
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className={`${buttonCls} w-full border border-slate-600`}>
        <CopyPlus size={16} /> Expandir este juego
      </button>
    );

  const generate = async () => {
    setBusy(true);
    const abort = new AbortController();
    abortRef.current = abort;
    const next = expandRef(setRef, extra);
    const tables = await rebuildSet(next, abort.signal);
    if (tables) onExpand(tables, next);
  };

  const first = setRef.count + 1;
  const last = setRef.count + extra;
  return (
    <section className="space-y-3 rounded-lg border border-slate-700 bg-slate-900 p-4">
      <h2 className="text-sm font-semibold">¿Cuántas tablas más quieres?</h2>
      <fieldset disabled={busy}>
        <Slider label="Tablas nuevas" min={1} max={room} value={extra} onChange={setExtra} />
      </fieldset>
      <p className="text-xs text-slate-300">
        {extra === 1 ? `Se agrega la tabla ${first}` : `Se agregan las tablas ${first} a ${last}`}, sin repetir formas de ganar con las {setRef.count} anteriores, que no cambian.
        {hasSaved && ' Reemplaza el juego guardado en este navegador; ahí mismo se puede deshacer.'}
      </p>
      <p className="text-xs text-amber-200">
        ¿Ya habías expandido este juego? Escanea una tabla de la última expansión: desde una anterior saldrían otra vez las mismas tablas. Las que se editaron o agregaron a mano tampoco se toman en cuenta.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" disabled={busy} onClick={() => setOpen(false)} className={`${buttonCls} border border-slate-600`}>
          Cancelar
        </button>
        <button type="button" disabled={busy} onClick={() => void generate()} className={`${buttonCls} bg-amber-500 text-slate-950`}>
          {busy ? 'Generando…' : 'Expandir'}
        </button>
      </div>
    </section>
  );
}
