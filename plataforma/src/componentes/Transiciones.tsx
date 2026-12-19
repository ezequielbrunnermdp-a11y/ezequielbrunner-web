'use client';
// Transición entre páginas con la API View Transitions: la página que sale se desvanece y la
// nueva entra con un leve ascenso. Si el navegador no la tiene, la navegación es la normal.
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

type DocumentoConTransiciones = Document & { startViewTransition?: (cb: () => Promise<void> | void) => { finished: Promise<void> } };

export default function Transiciones() {
  const router = useRouter();
  const ruta = usePathname();
  const espera = useRef<(() => void) | null>(null);

  useEffect(() => {
    espera.current?.();
    espera.current = null;
  }, [ruta]);

  useEffect(() => {
    const doc = document as DocumentoConTransiciones;
    if (!doc.startViewTransition) return;
    const alHacerClic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || a.target || a.hasAttribute('download') || a.dataset.sinTransicion !== undefined) return;
      const destino = new URL(a.href, location.href);
      if (destino.origin !== location.origin || destino.pathname.startsWith('/admin') || destino.pathname.startsWith('/api')) return;
      if (destino.pathname === location.pathname) return; // anclas y misma página: comportamiento normal
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      e.preventDefault();
      doc.startViewTransition!(
        () =>
          new Promise<void>((listo) => {
            const fin = window.setTimeout(listo, 900);
            espera.current = () => {
              window.clearTimeout(fin);
              listo();
            };
            router.push(destino.pathname + destino.search + destino.hash);
          }),
      );
    };
    document.addEventListener('click', alHacerClic, true);
    return () => document.removeEventListener('click', alHacerClic, true);
  }, [router]);

  return null;
}
