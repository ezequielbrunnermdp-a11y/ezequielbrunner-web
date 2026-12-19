import type { Metadata } from 'next';
import Link from 'next/link';
import { Izquierda } from '@/componentes/Iconos';
import JsonLd from '@/componentes/JsonLd';
import { Biblioteca } from '@/componentes/Piezas';
import { obtenerPublicaciones } from '@/lib/contenido';
import { SITIO_URL } from '@/lib/config';
import { grafo, ID_PERSONA, migas } from '@/lib/seo';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Publicaciones y doctrina',
  description: 'Doctrina, investigaciones, ponencias y textos de opinión de Ezequiel Brunner sobre derecho laboral, derecho e inteligencia artificial, con su fuente original y la cita en formato APA para copiar.',
  alternates: { canonical: '/publicaciones' },
  openGraph: { title: 'Publicaciones de Ezequiel Brunner', url: '/publicaciones' },
};

export default async function Publicaciones() {
  const publicaciones = await obtenerPublicaciones();
  const lista = {
    '@type': 'CollectionPage',
    name: 'Publicaciones de Ezequiel Brunner',
    url: `${SITIO_URL}/publicaciones`,
    about: { '@id': ID_PERSONA },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: publicaciones.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITIO_URL}/publicaciones/${p.slug}`, name: p.titulo })),
    },
  };
  return (
    <>
      <section className="ficha ancho" aria-labelledby="t-publicaciones">
        <Link className="rotulo" href="/ezequiel-brunner">
          <Izquierda /> Ezequiel Brunner
        </Link>
        <h1 id="t-publicaciones">Doctrina y publicaciones</h1>
        <p className="resumen-pub" style={{ color: 'var(--plata)', maxWidth: '34em', margin: '18px 0 36px' }}>
          Trabajos académicos y textos de opinión, cada uno con su fuente original, su ficha y la cita para copiar.
        </p>
        <Biblioteca publicaciones={publicaciones} />
      </section>
      <div style={{ height: 'clamp(64px,8vw,120px)' }} />
      <JsonLd datos={grafo(lista, migas([{ nombre: 'Inicio', ruta: '/' }, { nombre: 'Publicaciones', ruta: '/publicaciones' }]))} />
    </>
  );
}
