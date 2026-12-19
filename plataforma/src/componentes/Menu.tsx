'use client';
// Menú flotante: arriba en computadoras, abajo en el celular con una hoja a pantalla completa.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Monograma from './Monograma';

const SECCIONES = [
  { href: '/actualidad', num: '01', nombre: 'Actualidad' },
  { href: '/inteligencia-artificial', num: '02', nombre: 'Inteligencia artificial' },
  { href: '/ezequiel-brunner', num: '03', nombre: 'Ezequiel Brunner' },
];

function esActual(ruta: string, href: string) {
  if (ruta === href || ruta.startsWith(`${href}/`)) return true;
  return href === '/ezequiel-brunner' && ruta.startsWith('/publicaciones');
}

export default function Menu({ email, linkedin }: { email: string; linkedin: string }) {
  const ruta = usePathname();
  const [abierta, setAbierta] = useState(false);
  const hoja = useRef<HTMLDivElement>(null);

  useEffect(() => setAbierta(false), [ruta]);
  useEffect(() => {
    if (abierta) hoja.current?.querySelector<HTMLElement>('a')?.focus();
    document.documentElement.style.overflow = abierta ? 'hidden' : '';
  }, [abierta]);

  return (
    <>
      <nav className="menu" aria-label="Principal">
        <Link className="marca" href="/" aria-label="Inicio · Ezequiel Brunner" data-magnetico="">
          <Monograma />
        </Link>
        {SECCIONES.map((s) => (
          <Link key={s.href} href={s.href} aria-current={esActual(ruta, s.href) ? 'page' : undefined}>
            <span className="num">{s.num}</span>
            {s.nombre}
          </Link>
        ))}
        <button className="menu-boton" type="button" aria-expanded={abierta} aria-controls="hoja" onClick={() => setAbierta((v) => !v)}>
          {abierta ? 'Cerrar' : 'Menú'}
        </button>
      </nav>
      <div className={`hoja${abierta ? ' abierta' : ''}`} id="hoja" ref={hoja} onKeyDown={(e) => e.key === 'Escape' && setAbierta(false)}>
        <span className="hoja-marca" aria-hidden="true" style={{ width: 44, color: 'var(--azul-claro)', marginBottom: 18 }}>
          <Monograma />
        </span>
        <Link href="/" onClick={() => setAbierta(false)}>
          <span className="num">00</span>Inicio
        </Link>
        {SECCIONES.map((s) => (
          <Link key={s.href} href={s.href} onClick={() => setAbierta(false)} aria-current={esActual(ruta, s.href) ? 'page' : undefined}>
            <span className="num">{s.num}</span>
            {s.nombre}
          </Link>
        ))}
        <div className="hoja-pie">
          <a href={`mailto:${email}`}>{email}</a>
          <a href={linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </div>
      </div>
    </>
  );
}
