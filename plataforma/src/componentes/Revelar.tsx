'use client';
// Aparición suave de los bloques marcados con data-revelar cuando entran en pantalla.
import { useEffect } from 'react';

export default function Revelar() {
  useEffect(() => {
    const bloques = Array.from(document.querySelectorAll<HTMLElement>('[data-revelar]:not(.visto)'));
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      bloques.forEach((b) => b.classList.add('visto'));
      return;
    }
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('visto');
          observador.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    );
    bloques.forEach((b) => observador.observe(b));
    return () => observador.disconnect();
  }, []);
  return null;
}
