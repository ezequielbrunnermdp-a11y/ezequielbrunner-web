'use client';
// Barra fina de avance de lectura (solo el texto del artículo cuenta).
import { useEffect, useRef } from 'react';

export default function Progreso({ objetivo }: { objetivo: string }) {
  const barra = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = document.getElementById(objetivo);
    const b = barra.current;
    if (!el || !b) return;
    let pendiente = 0;
    const medir = () => {
      pendiente = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      const avance = Math.min(1, Math.max(0, (window.innerHeight * 0.25 - r.top) / Math.max(1, total)));
      b.style.setProperty('--avance', avance.toFixed(4));
    };
    const pedir = () => {
      if (!pendiente) pendiente = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    return () => {
      window.removeEventListener('scroll', pedir);
      window.removeEventListener('resize', pedir);
      cancelAnimationFrame(pendiente);
    };
  }, [objetivo]);
  return (
    <div className="progreso" ref={barra} aria-hidden="true">
      <span />
    </div>
  );
}
