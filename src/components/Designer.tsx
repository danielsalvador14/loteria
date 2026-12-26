import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import CardPicker from './CardPicker';
import ControlPanel, { type TableActions } from './ControlPanel';
import EditBanner from './EditBanner';
import PanelResizer from './PanelResizer';
import Sheet from './Sheet';
import { getGeometry } from '../lib/dimensions';
import { exportSheetPng } from '../lib/exportPng';
import { analyzeRepeats } from '../lib/rules';
import { loadPanelWidth, loadSettings, loadTables, savePanelWidth, saveSettings, saveTables } from '../lib/storage';
import { createExtra, createGame } from '../lib/tableSet';
import type { GameTable, Settings } from '../lib/types';

/** Ancho mínimo del panel izquierdo (px); el máximo es la mitad de la ventana. */
const PANEL_MIN = 380;
const MAX_UNDO = 50;

/** Tablas del juego y su historial para «Deshacer». */
interface Game {
  tables: readonly GameTable[];
  past: readonly (readonly GameTable[])[];
}

interface DesignerProps {
  /** Índice de la tabla que se muestra al abrir (la recién agregada o la que se veía en el QR). */
  initialSelected?: number;
  /** Juego completo que viene de un QR: reemplaza al guardado, que queda en «Deshacer». */
  incoming?: readonly GameTable[];
}

/** Generador, editor y exportación del juego de tablas. */
export default function Designer({ initialSelected = 0, incoming }: DesignerProps) {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [game, setGame] = useState<Game>(() => {
    const saved = loadTables();
    if (incoming) return { tables: incoming, past: saved.length ? [saved] : [] };
    return { tables: saved.length ? saved : createGame(settings.count), past: [] };
  });
  const { tables } = game;
  const [selectedRaw, setSelected] = useState(initialSelected);
  const selected = Math.min(selectedRaw, tables.length - 1);
  const [picking, setPicking] = useState<{ table: number; index: number } | null>(null);
  const [panelWidth, setPanelWidth] = useState(() => loadPanelWidth(PANEL_MIN));
  const [windowW, setWindowW] = useState(() => window.innerWidth);
  const [viewport, setViewport] = useState({ width: 800, height: 900 });
  const [busy, setBusy] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [message, setMessage] = useState('');
  const sheetRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => saveTables(tables), [tables]);
  useEffect(() => savePanelWidth(panelWidth), [panelWidth]);

  useEffect(() => {
    const onResize = () => setWindowW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // En algunos celulares print() regresa antes de imprimir: las hojas se quitan hasta que el navegador avisa
  useEffect(() => {
    const done = () => setPrinting(false);
    window.addEventListener('afterprint', done);
    return () => window.removeEventListener('afterprint', done);
  }, []);

  // Escala de vista previa para que la hoja completa quepa en su espacio
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setViewport({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const report = useMemo(() => analyzeRepeats(tables.map((t) => t.cards)), [tables]);
  const others = useMemo(() => (picking ? tables.filter((_, i) => i !== picking.table).map((t) => t.cards) : []), [tables, picking]);
  const geo = useMemo(() => getGeometry(settings), [settings]);
  const { w, h } = geo.sheetPx;
  const scale = Math.max(0.1, Math.min((viewport.width - 32) / w, (viewport.height - 32) / h));
  const panelMax = Math.max(PANEL_MIN, Math.floor(windowW / 2));
  const panelW = Math.min(panelWidth, panelMax);

  const { perPage } = settings;
  const pages = Math.ceil(tables.length / perPage);
  const editedNumbers = tables.flatMap((t, i) => (t.edited ? [i + 1] : []));
  const pageIndex = Math.floor(selected / perPage);

  const update = (next: readonly GameTable[]) => setGame((g) => ({ tables: next, past: [...g.past, g.tables].slice(-MAX_UNDO) }));

  const actions: TableActions = {
    generate: () => {
      update(createGame(settings.count));
      setSelected(0);
    },
    add: () => {
      update([...tables, createExtra(tables)]);
      setSelected(tables.length);
    },
    redo: () => {
      const { cards } = createExtra(tables);
      update(tables.map((t, i) => (i === selected ? { ...t, cards, edited: true } : t)));
    },
    duplicate: () => {
      update([...tables, tables[selected]]);
      setSelected(tables.length);
    },
    remove: () => update(tables.filter((_, i) => i !== selected)),
    undo: () => setGame((g) => (g.past.length ? { tables: g.past[g.past.length - 1], past: g.past.slice(0, -1) } : g)),
    load: (file) => {
      setSettings(file.settings);
      if (file.tables.length) update(file.tables);
      setSelected(0);
    },
  };

  const onExport = async () => {
    if (!sheetRef.current) return;
    setBusy(true);
    setMessage('Generando la imagen…');
    // Espera un frame para que la interfaz muestre el aviso antes de capturar
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    try {
      const { width, height } = await exportSheetPng(sheetRef.current, {
        exportPx: geo.exportPx,
        dpi: geo.exportDpi,
        filename: `loteria-hoja-${pageIndex + 1}-${geo.exportDpi}dpi.png`,
      });
      setMessage(`✔ Exportado: ${width} × ${height} px a ${geo.exportDpi} DPI`);
    } catch (err) {
      console.error(err);
      setMessage('✖ Error al exportar. Revisa la consola.');
    } finally {
      setBusy(false);
    }
  };

  const onPrint = async () => {
    setBusy(true);
    setMessage('');
    // Las hojas solo existen mientras se imprime; se espera a que carguen sus imágenes
    flushSync(() => setPrinting(true));
    try {
      const images = [...(printRef.current?.querySelectorAll('img') ?? [])];
      await Promise.all([document.fonts.ready, ...images.map((img) => img.decode())]);
      window.print();
    } catch (err) {
      console.error(err);
      setMessage('✖ No se pudieron cargar las imágenes para imprimir.');
      setPrinting(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="app-ui flex h-full max-md:h-auto max-md:flex-col-reverse md:overflow-hidden">
        <ControlPanel
          width={panelW}
          settings={settings}
          tables={tables}
          selected={selected}
          report={report}
          geo={geo}
          busy={busy}
          canUndo={game.past.length > 0}
          message={message}
          actions={actions}
          onSelect={setSelected}
          onSettings={setSettings}
          onExport={onExport}
          onPrint={onPrint}
        />
        <div className="contents max-md:hidden">
          <PanelResizer width={panelW} min={PANEL_MIN} max={panelMax} onWidth={setPanelWidth} />
        </div>
        <main className="flex min-w-0 flex-1 flex-col bg-[#2a2f3a] max-md:h-[80vh] max-md:flex-none">
          {editedNumbers.length > 0 && (
            <EditBanner>{editedNumbers.length === 1 ? `La tabla ${editedNumbers[0]} se editó o agregó a mano.` : `Las tablas ${editedNumbers.join(', ')} se editaron o agregaron a mano.`}</EditBanner>
          )}
          <nav className="flex flex-none items-center justify-center gap-3 border-b border-black/30 bg-slate-900/80 py-2 text-xs">
            <button type="button" title="Hoja anterior" disabled={pageIndex === 0} onClick={() => setSelected((pageIndex - 1) * perPage)} className="rounded p-1.5 hover:bg-slate-700 disabled:opacity-30">
              <ChevronLeft size={16} />
            </button>
            Hoja {pageIndex + 1} de {pages}
            <button type="button" title="Hoja siguiente" disabled={pageIndex >= pages - 1} onClick={() => setSelected((pageIndex + 1) * perPage)} className="rounded p-1.5 hover:bg-slate-700 disabled:opacity-30">
              <ChevronRight size={16} />
            </button>
          </nav>
          <div ref={viewportRef} className="flex min-h-0 flex-1 items-center justify-center overflow-hidden">
            <div className="flex-none shadow-2xl" style={{ width: w * scale, height: h * scale }}>
              <div style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
                <Sheet ref={sheetRef} settings={settings} geo={geo} tables={tables} first={pageIndex * perPage} onPick={(table, index) => setPicking({ table, index })} />
              </div>
            </div>
          </div>
        </main>
        {picking && (
          <CardPicker
            table={tables[picking.table].cards}
            index={picking.index}
            cardSet={settings.cardSet}
            others={others}
            onClose={() => setPicking(null)}
            onChoose={(next) => {
              update(tables.map((t, i) => (i === picking.table ? { ...t, cards: next, edited: true } : t)));
              setSelected(picking.table);
              setPicking(null);
            }}
          />
        )}
      </div>

      {printing && (
        <div ref={printRef} className="print-area">
          <style>{`@page { size: ${geo.sheet.w}cm ${geo.sheet.h}cm; margin: 0; }`}</style>
          {Array.from({ length: pages }, (_, p) => (
            <Sheet key={p} settings={settings} geo={geo} tables={tables} first={p * perPage} />
          ))}
        </div>
      )}
    </>
  );
}
