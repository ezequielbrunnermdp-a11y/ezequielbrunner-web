'use client';
// Imagen de una noticia, servida por el medio. Si no carga, queda una placa con el nombre del medio.
import { useEffect, useRef, useState } from 'react';

export default function Miniatura({ src, medio, className = '' }: { src: string | null; medio: string; className?: string }) {
  const [fallo, setFallo] = useState(false);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // pudo fallar antes de que React tomara el control de la página
    const el = img.current;
    if (el && el.complete && el.naturalWidth === 0) setFallo(true);
  }, []);

  if (!src || fallo) {
    return (
      <span className={`miniatura miniatura--vacia ${className}`} aria-hidden="true">
        <span>{medio}</span>
      </span>
    );
  }
  return (
    <span className={`miniatura ${className}`}>
      <img ref={img} src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFallo(true)} />
    </span>
  );
}
