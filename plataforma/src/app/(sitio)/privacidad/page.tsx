import type { Metadata } from 'next';
import Link from 'next/link';
import { CORREO_RRHH } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Privacidad',
  description: 'Qué datos usa este sitio.',
  alternates: { canonical: '/privacidad' },
};

export default function Privacidad() {
  return (
    <section className="cabezal texto-legal" aria-labelledby="titulo">
      <div className="contenedor contenedor--texto">
        <p className="etiqueta">Privacidad</p>
        <h1 id="titulo" className="titular-m">
          Qué datos usa este sitio.
        </h1>
        <p>Este sitio no usa cookies de seguimiento, publicidad ni herramientas de analítica de terceros, y no tiene formularios.</p>
        <h2>Postulaciones</h2>
        <p>
          Las postulaciones se envían desde el correo de cada persona a <a href={`mailto:${CORREO_RRHH}`}>{CORREO_RRHH}</a>. El
          sitio no recibe ni almacena esos datos.
        </p>
        <h2>Actualidad IA y publicaciones</h2>
        <p>
          Las noticias y publicaciones enlazan a sus medios. Las imágenes de las noticias se cargan desde el sitio de cada medio,
          que puede registrar la visita según su propia política.
        </p>
        <h2>Alojamiento</h2>
        <p>El sitio se aloja en Netlify, que puede registrar datos técnicos de acceso (como la dirección IP) por motivos de seguridad.</p>
        <p>
          <Link href="/">Volver al inicio</Link>
        </p>
      </div>
    </section>
  );
}
