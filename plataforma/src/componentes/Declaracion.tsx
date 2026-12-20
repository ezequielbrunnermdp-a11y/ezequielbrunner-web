// Frase grande de «Sobre mí»: cada palabra se enciende al desplazarse (solo CSS; sin soporte, se ve completa).
import type { CSSProperties } from 'react';

export default function Declaracion({ texto, id }: { texto: string; id?: string }) {
  const palabras = texto.split(/\s+/);
  return (
    <p className="declaracion" id={id}>
      {palabras.map((p, i) => (
        <span key={i} className="declaracion__p" style={{ '--i': i, '--n': palabras.length } as CSSProperties}>
          {p}
          {i < palabras.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}
