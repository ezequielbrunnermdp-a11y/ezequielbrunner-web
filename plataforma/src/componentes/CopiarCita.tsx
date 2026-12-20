'use client';
import { useState } from 'react';
import { Copiar, Hecho } from './Iconos';

export default function CopiarCita({ texto, etiqueta = 'Copiar cita (APA)', clase = 'enlace' }: { texto: string; etiqueta?: string; clase?: string }) {
  const [hecho, setHecho] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setHecho(true);
      window.setTimeout(() => setHecho(false), 1800);
    } catch {
      window.prompt('Copiá la cita:', texto);
    }
  };
  return (
    <button type="button" className={clase} onClick={copiar} aria-live="polite">
      {hecho ? <Hecho /> : <Copiar />}
      {hecho ? 'Cita copiada' : etiqueta}
    </button>
  );
}
