import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import ControlPanel from './components/ControlPanel';
import PanelResizer from './components/PanelResizer';
import Sheet from './components/Sheet';
import { normalizeSettings } from './lib/config';
import { getGeometry } from './lib/dimensions';
import { exportSheetPng } from './lib/exportPng';
import type { Settings } from './lib/types';

const STORAGE_KEY = 'loteria:v1';
const PANEL_KEY = 'loteria:panelWidth';
/** Ancho mínimo del panel izquierdo (px); el máximo es la mitad de la ventana. */
const PANEL_MIN = 380;

/** Lee y parsea JSON de localStorage; null si no existe, no es JSON o no hay almacenamiento. */
function readStorage(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* almacenamiento no disponible o cuota excedida */
  }
}

function loadPanelWidth(): number {
  const v = readStorage(PANEL_KEY);
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(PANEL_MIN, Math.round(v)) : PANEL_MIN;
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(() => normalizeSettings(readStorage(STORAGE_KEY)));
  const [panelWidth, setPanelWidth] = useState(loadPanelWidth);
  const [windowW, setWindowW] = useState(() => window.innerWidth);
  const [viewport, setViewport] = useState({ width: 800, height: 900 });
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState('');
  const sheetRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => writeStorage(STORAGE_KEY, settings), [settings]);
  useEffect(() => writeStorage(PANEL_KEY, panelWidth), [panelWidth]);

  useEffect(() => {
    const onResize = () => setWindowW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Escala de vista previa para que la hoja completa quepa en el panel derecho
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

  const panelMax = Math.max(PANEL_MIN, Math.floor(windowW / 2));
  const panelW = Math.min(panelWidth, panelMax);
  const geo = useMemo(() => getGeometry(settings.page, settings.exportDpi), [settings.page, settings.exportDpi]);
  const { w, h } = geo.sheetPx;
  const scale = Math.max(0.1, Math.min((viewport.width - 64) / w, (viewport.height - 64) / h));

  const onExport = async () => {
    if (!sheetRef.current) return;
    setExporting(true);
    setMessage('');
    // Espera un frame para que la interfaz muestre el estado "generando" antes de capturar
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    try {
      const { width, height } = await exportSheetPng(sheetRef.current, {
        exportPx: geo.exportPx,
        dpi: geo.exportDpi,
        backgroundColor: settings.pageBg,
      });
      setMessage(`✔ Exportado: ${width} × ${height} px a ${geo.exportDpi} DPI`);
    } catch (err) {
      console.error(err);
      setMessage('✖ Error al exportar. Revisa la consola.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex h-full overflow-hidden">
      <ControlPanel width={panelW} settings={settings} geo={geo} exporting={exporting} message={message} onSettings={setSettings} onExport={onExport} />
      <PanelResizer width={panelW} min={PANEL_MIN} max={panelMax} onWidth={setPanelWidth} />
      <main ref={viewportRef} className="flex min-w-0 flex-1 items-center justify-center overflow-hidden bg-[#2a2f3a]">
        <div className="flex-none shadow-2xl" style={{ width: w * scale, height: h * scale }}>
          <div style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            <Sheet ref={sheetRef} settings={settings} />
          </div>
        </div>
      </main>
    </div>
  );
}
