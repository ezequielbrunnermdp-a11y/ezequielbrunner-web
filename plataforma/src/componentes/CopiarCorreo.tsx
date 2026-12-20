'use client';
import { useState } from 'react';

export default function CopiarCorreo({ correo }: { correo: string }) {
  const [estado, setEstado] = useState<'listo' | 'copiado' | 'error'>('listo');

  async function copiar() {
    try {
      await navigator.clipboard.writeText(correo);
      setEstado('copiado');
    } catch {
      setEstado('error');
    }
    window.setTimeout(() => setEstado('listo'), 2400);
  }

  return (
    <button type="button" className="boton-copiar" onClick={copiar}>
      <span aria-live="polite">{estado === 'copiado' ? 'Copiado' : estado === 'error' ? 'No se pudo copiar' : 'Copiar dirección'}</span>
    </button>
  );
}
