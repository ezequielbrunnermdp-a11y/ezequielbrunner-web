'use client';
// Cuenta visitas por página, sin cookies y sin guardar la dirección IP. Respeta "No rastrear".
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

let primeraVista = true;

export default function Analitica() {
  const ruta = usePathname();
  useEffect(() => {
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (nav.doNotTrack === '1' || nav.globalPrivacyControl) return;
    const referente = primeraVista ? document.referrer || null : 'interno';
    primeraVista = false;
    const cuerpo = JSON.stringify({ ruta, referente });
    try {
      const enviado = nav.sendBeacon?.('/api/visita', new Blob([cuerpo], { type: 'application/json' }));
      if (!enviado) void fetch('/api/visita', { method: 'POST', body: cuerpo, keepalive: true, headers: { 'content-type': 'application/json' } });
    } catch {
      /* las estadísticas nunca rompen la página */
    }
  }, [ruta]);
  return null;
}
