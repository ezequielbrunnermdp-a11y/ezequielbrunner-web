import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JsonLd from '@/componentes/JsonLd';
import { SITIO_URL } from '@/lib/config';
import { obtenerPerfil, obtenerPublicacion, obtenerPublicaciones } from '@/lib/contenido';
import { grafo, migas, publicacionAcademica } from '@/lib/seo';
import VistaPublicacion from '@/vistas/VistaPublicacion';
import { IMAGEN_SITIO } from '@/lib/compartir';

export const revalidate = 3600;
export const dynamicParams = true;

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await obtenerPublicaciones()).filter((p) => p.tipo !== 'opinion').map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = await obtenerPublicacion(slug);
  if (!p) return { title: 'Publicación no encontrada', robots: { index: false } };
  const descripcion = p.resumen ?? `${p.titulo}. ${p.medio}${p.fecha ? `, ${p.fecha.slice(0, 4)}` : ''}.`;
  // metadatos para Google Académico
  const cita: Record<string, string> = {
    citation_title: p.titulo,
    citation_author: 'Brunner, Ezequiel',
    ...(p.fecha ? { citation_publication_date: p.fecha.replace(/-/g, '/') } : {}),
    ...(p.tipo === 'doctrina' || p.tipo === 'investigacion' ? { citation_journal_title: p.medio } : { citation_conference_title: p.medio }),
    ...(p.pdf ? { citation_pdf_url: p.pdf.startsWith('http') ? p.pdf : `${SITIO_URL}${p.pdf}` } : {}),
    citation_language: p.idioma,
  };
  return {
    title: p.titulo,
    description: descripcion,
    alternates: { canonical: `/publicaciones/${p.slug}` },
    openGraph: { type: 'article', title: p.titulo, description: descripcion, url: `/publicaciones/${p.slug}`, images: [IMAGEN_SITIO] },
    other: cita,
  };
}

export default async function PaginaPublicacion({ params }: Params) {
  const { slug } = await params;
  const [p, perfil] = await Promise.all([obtenerPublicacion(slug), obtenerPerfil()]);
  if (!p) notFound();
  return (
    <>
      <JsonLd datos={grafo(publicacionAcademica(p), migas([{ nombre: 'Inicio', ruta: '/' }, { nombre: 'Sobre mí', ruta: '/sobre-mi' }, { nombre: p.titulo, ruta: `/publicaciones/${p.slug}` }]))} />
      <VistaPublicacion publicacion={p} autor={perfil.nombre} />
    </>
  );
}
