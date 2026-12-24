import type { Ref } from 'react';
import type { Settings } from '../lib/types';

interface SheetProps {
  settings: Settings;
  ref?: Ref<HTMLDivElement>;
}

/** Hoja a tamaño real en cm: es el nodo que se exporta a PNG. */
export default function Sheet({ settings, ref }: SheetProps) {
  const { page, title, pageBg, textColor } = settings;
  return (
    <div
      ref={ref}
      className="sheet box-border overflow-hidden"
      style={{ width: `${page.w}cm`, height: `${page.h}cm`, padding: `${page.margin}cm`, background: pageBg, color: textColor }}
    >
      <h1 className="text-center font-display text-5xl font-bold">{title}</h1>
    </div>
  );
}
