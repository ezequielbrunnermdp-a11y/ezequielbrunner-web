// Pie: el nombre casi a lo ancho, hecho de partículas que se desarman y forman el monograma.
// Sin botones de contratación ni de presupuestos.
import Link from 'next/link';
import type { Perfil } from '@/lib/tipos';
import { Flecha } from './Iconos';
import LienzoPie from './LienzoPie';

export default function Pie({ perfil }: { perfil: Perfil }) {
  const enl = perfil.enlaces;
  return (
    <footer className="pie">
      <div className="ancho">
        <LienzoPie />
        <p className="sr">{perfil.nombre}</p>
        <div className="pie-filas">
          <nav aria-label="Pie">
            <a href={enl.linkedin} target="_blank" rel="noopener noreferrer" data-magnetico="">
              LinkedIn <Flecha />
            </a>
            {enl.instagram ? (
              <a href={enl.instagram} target="_blank" rel="noopener noreferrer" data-magnetico="">
                Instagram <Flecha />
              </a>
            ) : null}
            <a href={`mailto:${enl.email}`} data-magnetico="">
              {enl.email}
            </a>
            <Link href="/publicaciones">Publicaciones</Link>
            <Link href="/privacidad">Política de privacidad</Link>
          </nav>
          <p>
            © {new Date().getFullYear()} {perfil.nombre} · {perfil.ubicacion}
          </p>
        </div>
      </div>
    </footer>
  );
}
