import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download } from 'lucide-react';

/** Qué hojas lleva el PDF: el juego completo, solo la que se está viendo o solo las tablas de la última expansión. */
export type DownloadScope = 'all' | 'page' | 'expansion';

/** Última expansión del juego. */
export interface ExpansionInfo {
  number: number;
  /** Hojas que ocupan sus tablas. */
  pages: number;
}

interface DownloadButtonProps {
  /** Hoja que se está viendo, contando desde 1. */
  page: number;
  pages: number;
  /** null si el juego no se ha expandido. */
  expansion: ExpansionInfo | null;
  disabled: boolean;
  onDownload: (scope: DownloadScope) => void;
}

const countPages = (n: number): string => (n === 1 ? '1 página' : `${n} páginas`);

const partCls = 'flex items-center justify-center gap-2 bg-amber-500 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50';

/** Botón que descarga todas las hojas en PDF, con un menú a la derecha para elegir solo la actual o la expansión. */
export default function DownloadButton({ page, pages, expansion, disabled, onDownload }: DownloadButtonProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (e.target instanceof Node && !rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const choose = (scope: DownloadScope) => {
    setOpen(false);
    onDownload(scope);
  };

  const options: readonly { scope: DownloadScope; label: string; note: string }[] = [
    { scope: 'all', label: 'Todas las hojas', note: countPages(pages) },
    ...(expansion ? [{ scope: 'expansion' as const, label: `Solo la expansión ${expansion.number}`, note: countPages(expansion.pages) }] : []),
    { scope: 'page', label: 'Solo la hoja actual', note: `Hoja ${page}` },
  ];

  return (
    <div ref={rootRef} className="relative flex gap-px">
      <button type="button" disabled={disabled} onClick={() => choose('all')} className={`${partCls} flex-1 rounded-l-md px-3`}>
        <Download size={16} /> Descargar PDF
      </button>
      <button
        ref={toggleRef}
        type="button"
        title="Elegir qué descargar"
        aria-label="Elegir qué descargar"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className={`${partCls} rounded-r-md px-2.5`}
      >
        <ChevronDown size={16} className={open ? 'rotate-180' : ''} />
      </button>
      {open && (
        <div className="absolute inset-x-0 bottom-full z-10 mb-1 overflow-hidden rounded-md border border-slate-700 bg-slate-900 py-1 shadow-xl">
          {options.map(({ scope, label, note }) => (
            <button key={scope} type="button" onClick={() => choose(scope)} className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs hover:bg-slate-800">
              {label} <span className="text-[11px] text-slate-400">{note}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
