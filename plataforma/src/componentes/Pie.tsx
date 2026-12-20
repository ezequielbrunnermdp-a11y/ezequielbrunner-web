import Link from 'next/link';
import { perfil } from '@/lib/contenido';
import { SECCIONES } from './navegacion';

export default function Pie() {
  return (
    <footer className="pie">
      <div className="contenedor pie__interior">
        <div className="pie__firma">
          <p className="pie__nombre">{perfil.nombre}</p>
          <p>{perfil.ubicacion}</p>
        </div>
        <nav className="pie__nav" aria-label="Pie de página">
          {SECCIONES.map((s) => (
            <Link key={s.href} href={s.href}>
              {s.texto}
            </Link>
          ))}
          <Link href="/privacidad">Privacidad</Link>
        </nav>
        <p className="pie__aclaracion">{perfil.aclaracion}</p>
        <p className="pie__copia">© {new Date().getFullYear()} {perfil.nombre}</p>
      </div>
    </footer>
  );
}
