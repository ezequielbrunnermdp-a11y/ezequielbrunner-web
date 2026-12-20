'use client';
// Índice de capítulos de Sobre mí: marca el capítulo que se está leyendo.
import { useEffect, useState } from 'react';

export default function Indice({ capitulos }: { capitulos: { id: string; numero: string; titulo: string }[] }) {
  const [actual, setActual] = useState(capitulos[0]?.id);
  useEffect(() => {
    const secciones = capitulos.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entradas) => {
        const visibles = entradas.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visibles[0]) setActual(visibles[0].target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    secciones.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [capitulos]);

  // en el celular el índice es una tira horizontal: el capítulo activo queda a la vista
  useEffect(() => {
    const enlace = document.querySelector<HTMLElement>(`.indice a[href="#${actual}"]`);
    const tira = enlace?.closest('ol');
    if (enlace && tira && tira.scrollWidth > tira.clientWidth) {
      tira.scrollTo({ left: enlace.offsetLeft - 20, behavior: 'smooth' });
    }
  }, [actual]);

  return (
    <nav className="indice" aria-label="Capítulos">
      <ol>
        {capitulos.map((c) => (
          <li key={c.id}>
            <a href={`#${c.id}`} aria-current={actual === c.id ? 'true' : undefined}>
              <span>{c.numero}</span>
              <span>{c.titulo}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
