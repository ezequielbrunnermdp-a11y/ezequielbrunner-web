'use client';
// Barra superior translúcida. En el celular, un menú a pantalla completa.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { SECCIONES } from './navegacion';

export default function Cabecera() {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => setAbierto(false), [ruta]);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-abierto', abierto);
    if (!abierto) return;
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setAbierto(false);
      boton.current?.focus();
    };
    const alAgrandar = () => window.innerWidth > 900 && setAbierto(false);
    window.addEventListener('keydown', alTeclear);
    window.addEventListener('resize', alAgrandar);
    return () => {
      window.removeEventListener('keydown', alTeclear);
      window.removeEventListener('resize', alAgrandar);
    };
  }, [abierto]);

  const actual = (href: string) => (!href.includes('#') && (ruta === href || ruta.startsWith(`${href}/`)) ? 'page' : undefined);

  return (
    <>
      <header className="cabecera">
        <div className="contenedor cabecera__interior">
          <Link href="/" className="marca" aria-label="Ezequiel Brunner, inicio">
            Ezequiel Brunner
          </Link>
          <nav className="nav" aria-label="Principal">
            {SECCIONES.map((s) => (
              <Link key={s.href} href={s.href} aria-current={actual(s.href)}>
                {s.texto}
              </Link>
            ))}
          </nav>
          <button
            ref={boton}
            type="button"
            className="boton-menu"
            aria-expanded={abierto}
            aria-controls="menu"
            onClick={() => setAbierto((a) => !a)}
          >
            <span className="boton-menu__lineas" aria-hidden="true" />
            <span className="sr">{abierto ? 'Cerrar menú' : 'Abrir menú'}</span>
          </button>
        </div>
      </header>
      <div id="menu" className="menu" data-abierto={abierto} inert={!abierto}>
        <nav aria-label="Menú">
          <ul>
            {SECCIONES.map((s, i) => (
              <li key={s.href} style={{ '--i': i } as CSSProperties}>
                <Link href={s.href} aria-current={actual(s.href)} onClick={() => setAbierto(false)}>
                  {s.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="menu__pie">Mar del Plata, Argentina</p>
      </div>
    </>
  );
}
