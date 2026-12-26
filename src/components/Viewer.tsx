import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, LayoutGrid, Pencil, Plus, Square, SquarePen } from 'lucide-react';
import CardPicker from './CardPicker';
import EditBanner from './EditBanner';
import ExpandSet from './ExpandSet';
import SetGallery, { type GalleryItem } from './SetGallery';
import TableGrid from './TableGrid';
import { MAX_TABLES } from '../lib/generator';
import { loadSettings, loadTables, saveTables } from '../lib/storage';
import { encodeTable, type DecodedTable } from '../lib/tableCode';
import { expansionOf, rebuildSet, toGame } from '../lib/tableSet';
import type { GameTable, SetRef, Table } from '../lib/types';

/** Cómo se abre el generador: tal cual, en la tabla `selected` (índice) o con otro juego. */
export type HomeTarget = { selected?: number; game?: GameTable[] };

interface ViewerProps {
  /** null si el código del enlace no es válido. */
  scanned: DecodedTable | null;
  onHome: (target: HomeTarget) => void;
}

const buttonCls = 'flex items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-semibold disabled:opacity-40';
const tabCls = (active: boolean): string =>
  `flex items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-semibold ${active ? 'bg-slate-700 text-amber-300' : 'text-slate-300'}`;
const same = (a: Table, b: Table): boolean => a.every((card, i) => card === b[i]);

export default function Viewer({ scanned, onHome }: ViewerProps) {
  if (scanned) return <TableViewer scanned={scanned} onHome={onHome} />;
  return (
    <main className="mx-auto max-w-md space-y-4 p-8 text-center">
      <h1 className="font-display text-2xl font-bold text-amber-400">Esta tabla no existe</h1>
      <p className="text-sm text-slate-300">El enlace está incompleto o dañado. Vuelve a escanear el QR.</p>
      <button type="button" onClick={() => onHome({})} className={`${buttonCls} mx-auto bg-amber-500 text-slate-950`}>
        Ir al generador
      </button>
    </main>
  );
}

/**
 * Página que abre el QR: muestra la tabla impresa, deja ver las demás de su juego (se rehacen con la semilla)
 * una por una o en galería, y permite editar una copia de una tabla o del juego completo. Pensada para celular.
 */
function TableViewer({ scanned: { table: printed, ref }, onHome }: { scanned: DecodedTable; onHome: ViewerProps['onHome'] }) {
  const own = ref?.number ?? 0;
  /** Tablas distintas a las de la semilla, por número: la escaneada y las editadas aquí. */
  const [changed, setChanged] = useState<ReadonlyMap<number, Table>>(() => new Map([[own, printed]]));
  const [original, setOriginal] = useState<readonly Table[] | null>(null);
  const [number, setNumber] = useState(own);
  const [gallery, setGallery] = useState(false);
  const [editing, setEditing] = useState(false);
  const [picking, setPicking] = useState<number | null>(null);
  const [error, setError] = useState('');
  // En el celular de quien escanea no hay nada guardado: se ven las cartas de ejemplo
  const [{ cardSet }] = useState(loadSettings);
  const [hasSaved] = useState(() => loadTables().length > 0);

  useEffect(() => {
    if (!ref) return;
    const abort = new AbortController();
    void rebuildSet(ref, abort.signal).then((set) => set && setOriginal(set));
    return () => abort.abort();
  }, [ref]);

  /** El juego como se conoce aquí, con los cambios puestos; la posición es el número menos 1. */
  const game = useMemo(() => original?.map((t, i) => changed.get(i + 1) ?? t) ?? null, [original, changed]);
  const others = useMemo(() => game?.filter((_, i) => i + 1 !== number) ?? [], [game, number]);
  const tableAt = (n: number): Table => changed.get(n) ?? original?.[n - 1] ?? printed;
  /** Si la tabla ya no es la que da la semilla; las extra (0) nunca lo son. */
  const editedAt = (n: number): boolean => (n === 0 && ref !== null) || !same(tableAt(n), original?.[n - 1] ?? printed);
  const table = tableAt(number);

  const go = (next: number) => {
    setNumber(next);
    setError('');
    window.history.replaceState(null, '', `#${encodeTable(tableAt(next), ref && { ...ref, number: next })}`);
  };

  const openGallery = () => {
    setEditing(false);
    setGallery(true);
  };

  const openTable = (next: number) => {
    go(next);
    setGallery(false);
    window.scrollTo(0, 0);
  };

  const change = (next: Table) => {
    setChanged(new Map(changed).set(number, next));
    setPicking(null);
    // El enlace siempre corresponde a la tabla que se ve, para poder compartirla
    window.history.replaceState(null, '', `#${encodeTable(next, ref && { ...ref, number })}`);
  };

  const entry: GameTable = { cards: table, ref: ref && { ...ref, number }, edited: editedAt(number) };

  const addToGame = () => {
    const tables = loadTables();
    if (tables.length >= MAX_TABLES) return setError(`Tu juego ya tiene el máximo de ${MAX_TABLES} tablas.`);
    saveTables([...tables, entry]);
    onHome({ selected: tables.length });
  };

  /** Abre en el generador el juego de `setRef`, con los cambios puestos y la tabla extra al final. */
  const openGame = (set: readonly Table[], setRef: SetRef, selected?: number) => {
    const full: GameTable[] = toGame(set, setRef).map((t, i) => {
      const cards = changed.get(i + 1);
      return !cards || same(t.cards, cards) ? t : { ...t, cards, edited: true };
    });
    const extra = changed.get(0);
    if (extra && full.length < MAX_TABLES) full.push({ cards: extra, ref: { ...setRef, number: 0 }, edited: true });
    onHome({ game: full, selected: selected ?? full.length - 1 });
  };

  const first = own === 0 ? 0 : 1;
  /** Título de cada grupo de la galería, por el número de su primera tabla; solo si el juego se expandió. */
  const headings = new Map<number, string>();
  if (ref?.parts) {
    let start = 1;
    ref.parts.forEach((size, i) => {
      headings.set(start, `${i === 0 ? 'Juego original' : `Expansión ${i}`} (${size})`);
      start += size;
    });
  }
  const expansion = ref ? expansionOf({ ...ref, number }) : 0;
  const items: GalleryItem[] =
    ref && original
      ? Array.from({ length: ref.count + 1 - first }, (_, i) => {
          const n = first + i;
          return { number: n, table: tableAt(n), edited: editedAt(n), heading: headings.get(n) };
        })
      : [];

  const title = !ref ? 'Tabla de lotería' : gallery ? `Juego de ${ref.count} tablas` : number === 0 ? `Tabla extra de un juego de ${ref.count}` : `Tabla ${number} de ${ref.count}${expansion ? ` · Expansión\u00a0${expansion}` : ''}`;
  const hint = gallery
    ? 'Toca una tabla para verla en grande.'
    : editing
      ? 'Toca una carta para cambiarla. La tabla impresa no cambia.'
      : number === own
        ? 'Estas son las 16 cartas de la tabla que escaneaste.'
        : 'Otra tabla del mismo juego.';

  return (
    <>
      {!gallery && editedAt(number) && <EditBanner>Esta tabla se editó a mano.</EditBanner>}
      <main className="mx-auto flex max-w-xl flex-col gap-4 p-4">
        {ref && (
          <nav className="grid grid-cols-2 gap-1 rounded-lg bg-slate-900 p-1">
            <button type="button" aria-pressed={!gallery} onClick={() => setGallery(false)} className={tabCls(!gallery)}>
              <Square size={16} /> Una tabla
            </button>
            <button type="button" aria-pressed={gallery} onClick={openGallery} className={tabCls(gallery)}>
              <LayoutGrid size={16} /> Galería ({ref.count})
            </button>
          </nav>
        )}
        <header className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-bold text-amber-400">{title}</h1>
            <p className="text-sm text-slate-300">{hint}</p>
          </div>
          {ref && !gallery && (
            <nav className="flex flex-none gap-1">
              <button type="button" title="Tabla anterior" disabled={!original || number <= first} onClick={() => go(number - 1)} className="rounded border border-slate-700 p-2.5 disabled:opacity-30">
                <ChevronLeft size={18} />
              </button>
              <button type="button" title="Tabla siguiente" disabled={!original || number >= ref.count} onClick={() => go(number + 1)} className="rounded border border-slate-700 p-2.5 disabled:opacity-30">
                <ChevronRight size={18} />
              </button>
            </nav>
          )}
        </header>
        {ref && !original && <p className="text-center text-xs text-slate-400">Cargando las demás tablas del juego…</p>}
        {gallery ? (
          original && <SetGallery items={items} cardSet={cardSet} scanned={own} current={number} onOpen={openTable} />
        ) : (
          <>
            <div className="aspect-[2/3] w-full rounded-lg bg-white p-2">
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
              // Se espera a tener las demás tablas para poder avisar si un cambio repite una forma de ganar
              <button type="button" disabled={ref !== null && !original} onClick={() => setEditing(true)} className={`${buttonCls} bg-amber-500 text-slate-950`}>
                <Pencil size={16} /> Editar una copia
              </button>
            )}
          </>
        )}
        {ref ? (
          // En la galería queda a la vista aunque haya muchas tablas
          <div className={gallery ? 'sticky bottom-0 -mx-4 bg-slate-950/95 px-4 py-3' : ''}>
            <button type="button" disabled={!original} onClick={() => original && openGame(original, ref, number === 0 ? undefined : number - 1)} className={`${buttonCls} w-full border border-slate-600`}>
              <SquarePen size={16} /> Editar este juego en el generador
            </button>
            <p className="mt-1 text-center text-[11px] text-slate-400">
              Se abre una copia de las {ref.count} tablas.{hasSaved && ' Reemplaza el juego guardado en este navegador; ahí mismo se puede deshacer.'}
            </p>
          </div>
        ) : (
          <button type="button" onClick={() => onHome({})} className="py-2 text-sm text-slate-400 underline">
            Ir al generador de tablas
          </button>
        )}
        {ref && !gallery && !editing && <ExpandSet setRef={ref} hasSaved={hasSaved} onExpand={(set, next) => openGame(set, next, ref.count)} />}
        {picking !== null && <CardPicker table={table} index={picking} cardSet={cardSet} others={others} onChoose={change} onClose={() => setPicking(null)} />}
      </main>
    </>
  );
}
