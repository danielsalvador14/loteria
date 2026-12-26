import { TriangleAlert } from 'lucide-react';

/** Aviso al editar a mano: el QR solo conoce el juego original, no los cambios. */
export default function EditBanner({ children }: { children: string }) {
  return (
    <p role="status" className="flex flex-none items-start gap-2 border-b border-amber-500/40 bg-amber-950 px-4 py-2 text-xs text-amber-200">
      <TriangleAlert size={14} className="mt-0.5 flex-none" />
      <span>{children} Los QR solo conocen el juego original, así que una tabla editada puede repetir una forma de ganar con otra que también se haya editado a mano.</span>
    </p>
  );
}
