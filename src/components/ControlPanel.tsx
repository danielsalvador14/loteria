import { useState, type ChangeEvent } from 'react';
import { Download } from 'lucide-react';
import PageSection from './PageSection';
import { ColorField, FieldLabel, Section, Segmented, TextField } from './ui';
import { downloadConfig, parseConfig } from '../lib/config';
import { DEFAULT_SETTINGS } from '../lib/defaults';
import { EXPORT_DPI_OPTIONS, exceedsCanvasLimit, type Geometry } from '../lib/dimensions';
import type { Settings } from '../lib/types';

interface ControlPanelProps {
  width: number;
  settings: Settings;
  geo: Geometry;
  exporting: boolean;
  message: string;
  onSettings: (s: Settings) => void;
  onExport: () => void;
}

const buttonCls = 'flex-1 rounded-md border border-slate-700 px-2 py-1.5 text-center text-xs hover:bg-slate-800';

export default function ControlPanel({ width, settings, geo, exporting, message, onSettings, onExport }: ControlPanelProps) {
  const [error, setError] = useState('');
  const set = (patch: Partial<Settings>) => onSettings({ ...settings, ...patch });
  const tooBig = exceedsCanvasLimit(geo.exportPx);

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      onSettings(parseConfig(await file.text()));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo leer el archivo.');
    }
    input.value = '';
  };

  return (
    <aside style={{ width }} className="flex flex-none flex-col bg-slate-950">
      <div className="panel-scroll flex-1 overflow-y-auto">
        <Section>
          <TextField label="Título" value={settings.title} def={DEFAULT_SETTINGS.title} maxLength={80} onChange={(title) => set({ title })} />
          <ColorField label="Color del texto" value={settings.textColor} def={DEFAULT_SETTINGS.textColor} onChange={(textColor) => set({ textColor })} />
          <ColorField label="Fondo de la hoja" value={settings.pageBg} def={DEFAULT_SETTINGS.pageBg} onChange={(pageBg) => set({ pageBg })} />
        </Section>
        <PageSection page={settings.page} geo={geo} onPage={(page) => set({ page })} />
        <Section>
          <FieldLabel>Configuración</FieldLabel>
          <div className="flex gap-2">
            <button type="button" onClick={() => downloadConfig(settings)} className={buttonCls}>
              Descargar .json
            </button>
            <label className={`${buttonCls} cursor-pointer`}>
              Cargar .json
              <input type="file" accept="application/json,.json" onChange={onFile} className="hidden" />
            </label>
          </div>
          {error && <p className="text-[11px] text-red-300">{error}</p>}
        </Section>
      </div>
      <footer className="space-y-2 border-t border-slate-800 px-5 py-4">
        <Segmented
          options={EXPORT_DPI_OPTIONS.map((value) => ({ value, label: `${value} DPI` }))}
          value={settings.exportDpi}
          onChange={(exportDpi) => set({ exportDpi })}
        />
        <button
          type="button"
          disabled={exporting || tooBig}
          onClick={onExport}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-amber-500 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
        >
          <Download size={16} /> {exporting ? 'Generando…' : 'Descargar PNG'}
        </button>
        {tooBig && <p className="text-[11px] text-amber-300">La hoja es muy grande para esta calidad. Baja los DPI.</p>}
        {message && <p className="text-[11px] text-slate-400">{message}</p>}
      </footer>
    </aside>
  );
}
