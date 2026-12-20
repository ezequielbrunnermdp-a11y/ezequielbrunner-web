import Link from 'next/link';
import { FlechaDerecha } from '@/componentes/Iconos';

export default function VistaNoEncontrada() {
  return (
    <div className="pagina" data-tema="papel">
      <div className="contenedor no-encontrada">
        <p className="rotulo">Error 404</p>
        <h1 className="titular">Esta página no existe.</h1>
        <p className="bajada">Puede que la dirección haya cambiado con el rediseño del sitio.</p>
        <p style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginTop: 8 }}>
          <Link href="/" className="enlace">
            Inicio <FlechaDerecha />
          </Link>
          <Link href="/novedades-ia" className="enlace">
            Novedades IA <FlechaDerecha />
          </Link>
          <Link href="/sobre-mi" className="enlace">
            Sobre mí <FlechaDerecha />
          </Link>
        </p>
      </div>
    </div>
  );
}
