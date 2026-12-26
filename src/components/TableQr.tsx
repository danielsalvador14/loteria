import { useMemo } from 'react';
import { create } from 'qrcode';
import { tableUrl } from '../lib/tableCode';
import type { SetRef, Table } from '../lib/types';

/** Margen blanco alrededor del QR, en módulos: el estándar pide 4 para que la cámara lo encuentre. */
const QUIET = 4;

/** QR vectorial con el enlace a la tabla y la semilla de su juego; ocupa todo el ancho de su contenedor. */
export default function TableQr({ table, setRef }: { table: Table; setRef: SetRef | null }) {
  const { path, side } = useMemo(() => {
    const { modules } = create(tableUrl(table, setRef), { errorCorrectionLevel: 'M' });
    let d = '';
    for (let y = 0; y < modules.size; y++)
      for (let x = 0; x < modules.size; x++) if (modules.get(y, x)) d += `M${x + QUIET} ${y + QUIET}h1v1h-1z`;
    return { path: d, side: modules.size + QUIET * 2 };
  }, [table, setRef]);
  return (
    <svg viewBox={`0 0 ${side} ${side}`} shapeRendering="crispEdges" className="block h-full w-full" role="img" aria-label="QR de esta tabla">
      <rect width={side} height={side} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}
