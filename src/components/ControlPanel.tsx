import { useState, type ChangeEvent, type ReactNode } from 'react';
import { Copy, Dices, Plus, Printer, RefreshCw, Trash2, Undo2 } from 'lucide-react';
import BorderSection from './BorderSection';
import CardSetSection from './CardSetSection';
import DownloadButton, { type DownloadScope, type ExpansionInfo } from './DownloadButton';
import PageSection from './PageSection';
import RepeatMeter from './RepeatMeter';
import { FieldLabel, Section, Segmented, Slider, Toggle } from './ui';
import { downloadConfig, parseConfig, type GameFile } from '../lib/config';
import { DEFAULT_SETTINGS } from '../lib/defaults';
import { EXPORT_DPI_OPTIONS, QR_LIMITS, exceedsCanvasLimit, type Geometry } from '../lib/dimensions';
import { MAX_TABLES } from '../lib/generator';
import type { RepeatReport } from '../lib/rules';
import type { GameTable, Settings } from '../lib/types';

export interface TableActions {
  generate: () => void;
  add: () => void;
  /** Rehace solo la tabla seleccionada. */
  redo: () => void;
  duplicate: () => void;
  remove: () => void;
  undo: () => void;
  load: (game: GameFile) => void;
}

interface ControlPanelProps {
  width: number;
  settings: Settings;
  tables: readonly GameTable[];
  selected: number;
  report: RepeatReport;
  geo: Geometry;
  /** Hoja que se está viendo, contando desde 1. */
  page: number;
  pages: number;
  /** Última expansión; null si el juego no se ha expandido. */
  expansion: ExpansionInfo | null;
  busy: boolean;
  canUndo: boolean;
  message: string;
  actions: TableActions;
  onSelect: (table: number) => void;
  onSettings: (s: Settings) => void;
  onDownload: (scope: DownloadScope) => void;
  onPrint: (scope: 'all' | 'expansion') => void;
}

const smallCls = 'flex items-center justify-center gap-1.5 rounded-md border border-slate-700 px-2 py-1.5 text-xs hover:bg-slate-800 disabled:opacity-40';
const mainCls = 'flex w-full items-center justify-center gap-2 rounded-md bg-amber-500 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50';

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="border-t border-slate-800 px-5 pt-4 text-sm font-semibold text-slate-100">{children}</h2>;
}

export default function ControlPanel(props: ControlPanelProps) {
  const { width, settings, tables, selected, report, geo, page, pages, expansion, busy, canUndo, message, actions, onSelect, onSettings, onDownload, onPrint } = props;
  const [error, setError] = useState('');
  const D = DEFAULT_SETTINGS;
  const set = (patch: Partial<Settings>) => onSettings({ ...settings, ...patch });
  const tooBig = exceedsCanvasLimit(geo.exportPx);
  const full = tables.length >= MAX_TABLES;

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      actions.load(parseConfig(await file.text()));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo leer el archivo.');
    }
    input.value = '';
  };

  return (
    <aside style={{ '--panel': `${width}px` }} className="flex flex-none flex-col bg-slate-950 max-md:w-full md:w-(--panel)">
      <div className="panel-scroll flex-1 md:overflow-y-auto">
        <Section>
          <h1 className="font-display text-2xl font-bold text-amber-400">Lotería</h1>
          <Slider label="Tablas a generar" min={1} max={MAX_TABLES} value={settings.count} def={D.count} onChange={(count) => set({ count })} />
          <button type="button" disabled={busy} onClick={actions.generate} className={mainCls}>
            <Dices size={16} /> Generar {settings.count === 1 ? '1 tabla' : `${settings.count} tablas`}
          </button>
          <p className="text-[11px] text-slate-500">Reemplaza las tablas actuales. Puedes volver atrás con «Deshacer».</p>
          {tables.some((t) => !t.ref) && <p className="text-[11px] text-amber-300">Hay tablas de una versión anterior: su QR solo abre esa tabla. Genera un juego nuevo para que cada QR incluya todo el juego.</p>}
          <RepeatMeter report={report} onSelect={onSelect} />
        </Section>

        <Heading>Tablas ({tables.length})</Heading>
        <Section>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(40px,1fr))] gap-1.5">
            {tables.map((_, i) => {
              const repeated = report.perTable[i];
              return (
                <button
                  key={i}
                  type="button"
                  aria-pressed={i === selected}
                  title={repeated ? `Tabla ${i + 1}: ${repeated} formas de ganar repetidas` : `Tabla ${i + 1}: sin repeticiones`}
                  onClick={() => onSelect(i)}
                  className={`rounded border py-1.5 text-xs font-medium ${
                    i === selected ? 'border-amber-500 bg-amber-500 text-slate-950' : repeated ? 'border-red-500/60 text-red-300 hover:bg-slate-800' : 'border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400">Haz clic en cualquier carta de la hoja para cambiarla. En rojo, las tablas con repeticiones.</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={full} onClick={actions.add} className={smallCls}>
              <Plus size={14} /> Agregar tabla
            </button>
            <button type="button" disabled={!canUndo} onClick={actions.undo} className={smallCls}>
              <Undo2 size={14} /> Deshacer
            </button>
            <button type="button" onClick={actions.redo} className={smallCls}>
              <RefreshCw size={14} /> Rehacer la {selected + 1}
            </button>
            <button type="button" disabled={full} onClick={actions.duplicate} className={smallCls}>
              <Copy size={14} /> Duplicar la {selected + 1}
            </button>
            <button type="button" disabled={tables.length < 2} onClick={actions.remove} className={`${smallCls} col-span-2`}>
              <Trash2 size={14} /> Eliminar la {selected + 1}
            </button>
          </div>
        </Section>

        <Heading>Cartas</Heading>
        <CardSetSection cardSet={settings.cardSet} onCardSet={(cardSet) => set({ cardSet })} />

        <Heading>Hoja</Heading>
        <Section>
          <FieldLabel>Tablas por hoja</FieldLabel>
          <Segmented
            options={([1, 2, 4] as const).map((value) => ({ value, label: String(value) }))}
            value={settings.perPage}
            def={D.perPage}
            onChange={(perPage) => set({ perPage })}
          />
          {settings.perPage > 1 && <Toggle label="Líneas para cortar" checked={settings.cutLines} def={D.cutLines} onChange={(cutLines) => set({ cutLines })} />}
          <Slider label="Tamaño del QR" min={QR_LIMITS.min} max={QR_LIMITS.max} step={0.1} value={settings.qrCm} def={D.qrCm} display={`${settings.qrCm.toFixed(1)} cm`} onChange={(qrCm) => set({ qrCm })} />
          <Slider label="Separación entre cartas" min={0} max={5} step={0.5} value={settings.gapMm} def={D.gapMm} display={`${settings.gapMm} mm`} onChange={(gapMm) => set({ gapMm })} />
          <FieldLabel>Imagen en la casilla</FieldLabel>
          <Segmented
            options={[
              { value: 'contain', label: 'Completa' },
              { value: 'cover', label: 'Llenar (recorta)' },
            ]}
            value={settings.fit}
            def={D.fit}
            onChange={(fit) => set({ fit })}
          />
          <BorderSection border={settings.border} onBorder={(border) => set({ border })} />
        </Section>
        <PageSection page={settings.page} geo={geo} onPage={(page) => set({ page })} />

        <Heading>Guardar el juego</Heading>
        <Section>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => downloadConfig({ settings, tables: [...tables] })} className={smallCls}>
              Descargar .json
            </button>
            <label className={`${smallCls} cursor-pointer`}>
              Cargar .json
              <input type="file" accept="application/json,.json" onChange={onFile} className="hidden" />
            </label>
          </div>
          {error && <p className="text-[11px] text-red-300">{error}</p>}
          <p className="text-[11px] text-slate-500">Las tablas se guardan solas en este navegador.</p>
        </Section>
      </div>

      <footer className="space-y-2 border-t border-slate-800 px-5 py-4">
        <DownloadButton page={page} pages={pages} expansion={expansion} disabled={busy || tooBig} onDownload={onDownload} />
        <div className="flex gap-2">
          <div className="flex-1">
            <Segmented options={EXPORT_DPI_OPTIONS.map((value) => ({ value, label: `${value} DPI` }))} value={settings.exportDpi} onChange={(exportDpi) => set({ exportDpi })} />
          </div>
          <button type="button" disabled={busy} onClick={() => onPrint('all')} className={smallCls}>
            <Printer size={14} /> Imprimir todas
          </button>
        </div>
        {expansion && (
          <button type="button" disabled={busy} onClick={() => onPrint('expansion')} className={`${smallCls} w-full`}>
            <Printer size={14} /> Imprimir solo la expansión {expansion.number}
          </button>
        )}
        {tooBig && <p className="text-[11px] text-amber-300">La hoja es muy grande para esta calidad. Baja los DPI.</p>}
        {message && (
          <p role="status" className="text-[11px] text-slate-400">
            {message}
          </p>
        )}
      </footer>
    </aside>
  );
}
