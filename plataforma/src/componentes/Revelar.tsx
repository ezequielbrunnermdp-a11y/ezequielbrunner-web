'use client';
// Aparición suave de los bloques al entrar en pantalla. Sin JavaScript todo se ve igual
// (las reglas solo aplican con la clase .js en <html>).
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function Revelar() {
  const ruta = usePathname();
  useEffect(() => {
    const elementos = Array.from(document.querySelectorAll<HTMLElement>('[data-revelar]:not(.visible)'));
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      elementos.forEach((el) => el.classList.add('visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.01 },
    );
    elementos.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ruta]);
  return null;
}
