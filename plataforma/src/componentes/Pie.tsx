// Pie oscuro, igual en todo el sitio.
import Link from 'next/link';
import type { Perfil } from '@/lib/tipos';
import { FlechaAfuera } from './Iconos';

export default function Pie({ perfil }: { perfil: Perfil }) {
  const anio = new Date().getFullYear();
  return (
    <footer className="pie" data-tema="oscuro">
      <div className="contenedor">
        <p className="pie__nombre" aria-hidden="true">
          {perfil.nombre}
        </p>
        <p className="pie__frase">{perfil.frase}</p>
        <div className="pie__columnas">
          <div className="pie__col">
            <h2>Secciones</h2>
            <ul role="list">
              <li><Link href="/">Inicio</Link></li>
              <li><Link href="/sobre-mi">Sobre mí</Link></li>
              <li><Link href="/novedades-ia">Novedades IA</Link></li>
            </ul>
          </div>
          <div className="pie__col">
            <h2>Contacto</h2>
            <ul role="list">
              <li><a href={`mailto:${perfil.enlaces.email}`}>Correo</a></li>
              <li><a href={perfil.enlaces.linkedin} target="_blank" rel="noopener noreferrer me" className="enlace" style={{ fontWeight: 400 }}>LinkedIn <FlechaAfuera /></a></li>
              <li><a href={perfil.enlaces.aboutme} target="_blank" rel="noopener noreferrer me" className="enlace" style={{ fontWeight: 400 }}>about.me <FlechaAfuera /></a></li>
              {perfil.enlaces.instagram ? (
                <li><a href={perfil.enlaces.instagram} target="_blank" rel="noopener noreferrer me" className="enlace" style={{ fontWeight: 400 }}>Instagram <FlechaAfuera /></a></li>
              ) : null}
            </ul>
          </div>
          <div className="pie__col pie__col--ancha">
            <h2>Aclaración</h2>
            <p className="pie__nota">{perfil.aclaracion} Las opiniones publicadas en este sitio son personales.</p>
          </div>
        </div>
        <div className="pie__base">
          <span>© {anio} {perfil.nombre}</span>
          <span>{perfil.ubicacion} · {perfil.coordenadas}</span>
          <Link href="/privacidad">Privacidad</Link>
        </div>
      </div>
    </footer>
  );
}
