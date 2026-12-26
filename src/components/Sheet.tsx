import TableGrid from './TableGrid';
import TableQr from './TableQr';
import { FOOTER_GAP, type Geometry } from '../lib/dimensions';
import { expansionOf } from '../lib/tableSet';
import type { GameTable, Settings } from '../lib/types';

interface SheetProps {
  settings: Settings;
  geo: Geometry;
  tables: readonly GameTable[];
  /** Índice en el juego de la primera tabla de esta hoja. */
  first: number;
  /** Número que se imprime en cada tabla, si `tables` es solo una parte del juego; si falta, su lugar en la lista. */
  numbers?: readonly number[];
  onPick?: (table: number, index: number) => void;
}

const cm = (v: number): string => `${v}cm`;
const cutCls = 'pointer-events-none absolute border-dashed border-slate-400';

/** Hoja a tamaño real en cm: es el nodo que se exporta a PDF y el que se imprime. */
export default function Sheet({ settings, geo, tables, first, numbers, onPick }: SheetProps) {
  const { page, perPage, qrCm, gapMm, fit, cardSet, border, cutLines } = settings;
  return (
    <div className="sheet relative box-border overflow-hidden bg-white text-black" style={{ width: cm(geo.sheet.w), height: cm(geo.sheet.h), padding: cm(page.margin) }}>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${geo.cols}, ${geo.table.w}cm)`, gridAutoRows: cm(geo.table.h), gap: cm(geo.tableGap) }}>
        {tables.slice(first, first + perPage).map(({ cards: table, ref: setRef }, i) => (
          <div key={i} className="flex min-h-0 flex-col" style={{ gap: cm(FOOTER_GAP) }}>
            <div className="min-h-0 flex-1">
              <TableGrid table={table} gap={`${gapMm}mm`} cardSet={cardSet} fit={fit} border={border} onPick={onPick && ((index) => onPick(first + i, index))} />
            </div>
            <div className="flex flex-none items-center justify-between" style={{ height: cm(qrCm) }}>
              <div style={{ fontSize: '7pt', lineHeight: 1.35 }}>
                <div className="font-semibold" style={{ fontSize: '9pt' }}>
                  Tabla {numbers?.[first + i] ?? first + i + 1}
                  {setRef && expansionOf(setRef) > 0 && ` · Expansión ${expansionOf(setRef)}`}
                </div>
                {/* Disposición en números, por si no hay celular a la mano */}
                {[0, 4, 8, 12].map((r) => (
                  <div key={r} className="tabular-nums text-slate-600">
                    {table.slice(r, r + 4).map((n) => String(n).padStart(2, '0')).join(' · ')}
                  </div>
                ))}
              </div>
              <div className="flex-none" style={{ width: cm(qrCm), height: cm(qrCm) }}>
                <TableQr table={table} setRef={setRef} />
              </div>
            </div>
          </div>
        ))}
      </div>
      {cutLines && geo.cols > 1 && <div className={`${cutCls} inset-y-0 left-1/2 border-l`} />}
      {cutLines && geo.rows > 1 && <div className={`${cutCls} inset-x-0 top-1/2 border-t`} />}
    </div>
  );
}
