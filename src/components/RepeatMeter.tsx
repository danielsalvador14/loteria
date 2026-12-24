import { getCard } from '../lib/cards';
import type { RepeatReport } from '../lib/rules';

interface RepeatMeterProps {
  report: RepeatReport;
  onSelect: (table: number) => void;
}

/** Máximo de repeticiones que se detallan en la lista. */
const LISTED = 12;

/** Indicador de repeticiones: cuántas cuartetas ganadoras comparten dos o más tablas. */
export default function RepeatMeter({ report, onSelect }: RepeatMeterProps) {
  const n = report.wins.length;
  const tone = n === 0 ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300' : n <= 3 ? 'border-amber-500/50 bg-amber-500/10 text-amber-300' : 'border-red-500/50 bg-red-500/10 text-red-300';
  return (
    <div className={`rounded-lg border p-3 ${tone}`} data-testid="repeticiones">
      <div className="flex items-center gap-3">
        <span className="font-display text-4xl font-bold leading-none">{n}</span>
        <span className="text-xs leading-snug">
          {n === 1 ? 'forma de ganar repetida' : 'formas de ganar repetidas'}
          <span className="block text-slate-400">{n === 0 ? 'Ninguna tabla gana con las mismas 4 cartas que otra.' : 'Esas tablas siempre ganarían al mismo tiempo.'}</span>
        </span>
      </div>
      <dl className="mt-3 space-y-1 text-[11px] text-slate-300">
        <div className="flex justify-between gap-2">
          <dt>Cartas repetidas en la misma posición</dt>
          <dd className="font-mono">{report.samePosition}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>Máximo de cartas en común entre dos tablas</dt>
          <dd className="font-mono">{report.maxShared} de 16</dd>
        </div>
      </dl>
      {n > 0 && (
        <ul className="mt-3 space-y-2 border-t border-white/10 pt-2 text-[11px] text-slate-300">
          {report.wins.slice(0, LISTED).map((w) => (
            <li key={w.cards.join('-')}>
              {w.cards.map((c) => getCard(c).name).join(', ')}
              <span className="flex flex-wrap gap-2">
                {w.tables.map((t) => (
                  <button key={t} type="button" onClick={() => onSelect(t)} className="text-amber-300 underline">
                    Tabla {t + 1}
                  </button>
                ))}
              </span>
            </li>
          ))}
          {n > LISTED && <li className="text-slate-400">Y {n - LISTED} más.</li>}
        </ul>
      )}
    </div>
  );
}
