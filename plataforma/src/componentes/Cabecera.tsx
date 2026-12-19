'use client';
// Barra superior (computadora) y pestañas inferiores (celular). Toma el color de la zona que
// tiene debajo: clara sobre el papel, oscura sobre la galería.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export const SECCIONES = [
  { ruta: '/', nombre: 'Inicio' },
  { ruta: '/sobre-mi', nombre: 'Sobre mí' },
  { ruta: '/novedades-ia', nombre: 'Novedades IA' },
] as const;

function activa(ruta: string, actual: string) {
  if (ruta === '/') return actual === '/';
  return actual === ruta || actual.startsWith(`${ruta}/`);
}

type Tema = 'oscuro' | 'papel';

function temaEn(x: number, y: number): { tema: Tema; galeria: boolean } | null {
  const el = document.elementFromPoint(x, y);
  if (!el) return null;
  const zona = el.closest<HTMLElement>('[data-tema]');
  return { tema: (zona?.dataset.tema as Tema) ?? 'papel', galeria: !!el.closest('.portada') };
}

export default function Cabecera({ nombre }: { nombre: string }) {
  const actual = usePathname() || '/';
  const cabecera = useRef<HTMLElement>(null);
  const pestanas = useRef<HTMLElement>(null);
  const [arriba, setArriba] = useState<{ tema: Tema; solida: boolean }>({ tema: 'papel', solida: false });
  const [abajo, setAbajo] = useState<Tema>('papel');

  useEffect(() => {
    let pendiente = 0;
    const medir = () => {
      pendiente = 0;
      const alto = cabecera.current?.offsetHeight ?? 60;
      const sup = temaEn(24, alto + 2);
      if (sup) setArriba({ tema: sup.tema, solida: window.scrollY > 8 && !sup.galeria });
      const barra = pestanas.current;
      // (una barra fija no tiene offsetParent: se mira si se muestra)
      if (barra && barra.getClientRects().length > 0) {
        const inf = temaEn(24, window.innerHeight - barra.offsetHeight - 2);
        if (inf) setAbajo(inf.tema);
      }
    };
    const pedir = () => {
      if (!pendiente) pendiente = requestAnimationFrame(medir);
    };
    medir();
    const t = window.setTimeout(medir, 60);
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    return () => {
      window.removeEventListener('scroll', pedir);
      window.removeEventListener('resize', pedir);
      window.clearTimeout(t);
      cancelAnimationFrame(pendiente);
    };
  }, [actual]);

  return (
    <>
      <header ref={cabecera} className="cabecera" data-tema={arriba.tema} data-solida={arriba.solida ? '1' : '0'}>
        <div className="contenedor cabecera__barra">
          <Link href="/" className="marca" aria-label={`${nombre}, inicio`}>
            <span className="marca__punto" aria-hidden="true" />
            {nombre}
          </Link>
          <nav className="navegacion" aria-label="Secciones">
            {SECCIONES.map((s) => (
              <Link key={s.ruta} href={s.ruta} aria-current={activa(s.ruta, actual) ? 'page' : undefined}>
                {s.nombre}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <nav ref={pestanas} className="pestanas" data-tema={abajo} aria-label="Secciones">
        {SECCIONES.map((s) => (
          <Link key={s.ruta} href={s.ruta} aria-current={activa(s.ruta, actual) ? 'page' : undefined}>
            {s.nombre}
          </Link>
        ))}
      </nav>
    </>
  );
}
