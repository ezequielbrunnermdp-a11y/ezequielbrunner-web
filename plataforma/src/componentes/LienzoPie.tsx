'use client';
import { useEffect, useRef } from 'react';
import { PieParticulas } from '@/experience/pie';
import { useExperiencia } from './Experiencia';

export default function LienzoPie() {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const { calidad, listo } = useExperiencia();

  useEffect(() => {
    if (!listo || !calidad || !lienzo.current) return;
    const pie = new PieParticulas(lienzo.current, calidad);
    return () => pie.destruir();
  }, [listo, calidad]);

  return <canvas className="pie-lienzo" ref={lienzo} aria-hidden="true" />;
}
