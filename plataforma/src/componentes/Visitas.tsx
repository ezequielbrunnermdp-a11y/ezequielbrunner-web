'use client';
// Registro anónimo de visitas (ver /privacidad): la página y el dominio de procedencia.
// Sin cookies ni identificadores. Solo se activa con la base de datos configurada.
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

const ACTIVO = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

export default function Visitas() {
  const ruta = usePathname();
  const anterior = useRef<string | null>(null);
  useEffect(() => {
    if (!ACTIVO || !ruta || ruta === anterior.current) return;
    const referente = anterior.current ? 'interno' : document.referrer || null;
    anterior.current = ruta;
    const cuerpo = JSON.stringify({ ruta, referente });
    try {
      if (!navigator.sendBeacon?.('/api/visita', new Blob([cuerpo], { type: 'application/json' }))) {
        void fetch('/api/visita', { method: 'POST', body: cuerpo, headers: { 'content-type': 'application/json' }, keepalive: true });
      }
    } catch {
      /* sin registro: no pasa nada */
    }
  }, [ruta]);
  return null;
}
