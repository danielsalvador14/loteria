import { ColorField, FieldLabel, Segmented, Slider } from './ui';
import { BORDER_LIMITS, DEFAULT_SETTINGS } from '../lib/defaults';
import type { BorderStyle, CardBorder } from '../lib/types';

interface BorderSectionProps {
  border: CardBorder;
  onBorder: (border: CardBorder) => void;
}

const STYLES: readonly { value: BorderStyle; label: string }[] = [
  { value: 'none', label: 'Sin borde' },
  { value: 'solid', label: 'Línea' },
  { value: 'double', label: 'Doble' },
  { value: 'dashed', label: 'Guiones' },
  { value: 'dotted', label: 'Puntos' },
];

const mm = (v: number): string => `${v.toFixed(1)} mm`;

/** Borde de las cartas: estilo, grosor, color y esquinas. */
export default function BorderSection({ border, onBorder }: BorderSectionProps) {
  const D = DEFAULT_SETTINGS.border;
  const set = (patch: Partial<CardBorder>) => onBorder({ ...border, ...patch });
  return (
    <>
      <FieldLabel>Borde de las cartas</FieldLabel>
      <Segmented options={STYLES} value={border.style} def={D.style} onChange={(style) => set({ style })} />
      {border.style !== 'none' && (
        <>
          <Slider label="Grosor del borde" min={BORDER_LIMITS.minWidth} max={BORDER_LIMITS.maxWidth} step={0.1} value={border.widthMm} def={D.widthMm} display={mm(border.widthMm)} onChange={(widthMm) => set({ widthMm })} />
          <ColorField label="Color del borde" value={border.color} def={D.color} onChange={(color) => set({ color })} />
        </>
      )}
      <Slider label="Esquinas redondeadas" min={0} max={BORDER_LIMITS.maxRadius} step={0.5} value={border.radiusMm} def={D.radiusMm} display={mm(border.radiusMm)} onChange={(radiusMm) => set({ radiusMm })} />
    </>
  );
}
