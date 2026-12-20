import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JsonLd from '@/componentes/JsonLd';
import { SITIO_URL } from '@/lib/config';
import { obtenerArticulo, obtenerArticulos, obtenerCategorias, obtenerPerfil } from '@/lib/contenido';
import { markdownAHtml, textoPlano } from '@/lib/markdown';
import { aResumen, nombreCategoria, relacionados, rutaArticulo, rutaCategoria } from '@/lib/novedades';
import { articulo as schemaArticulo, grafo, migas } from '@/lib/seo';
import VistaArticulo from '@/vistas/VistaArticulo';
import { imagenNota } from '@/lib/compartir';

export const revalidate = 300;
export const dynamicParams = true;

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await obtenerArticulos()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const a = await obtenerArticulo(slug);
  if (!a) return { title: 'Nota no encontrada', robots: { index: false } };
  const descripcion = a.bajada || textoPlano(a.cuerpo).slice(0, 180);
  return {
    title: a.titulo,
    description: descripcion,
    alternates: { canonical: rutaArticulo(a) },
    authors: [{ name: 'Ezequiel Brunner', url: `${SITIO_URL}/sobre-mi` }],
    openGraph: {
      type: 'article',
      title: a.titulo,
      description: descripcion,
      url: rutaArticulo(a),
      publishedTime: a.publicadoEn ?? undefined,
      modifiedTime: a.actualizadoEn ?? undefined,
      authors: [`${SITIO_URL}/sobre-mi`],
      tags: a.etiquetas,
      images: [imagenNota(a.slug, a.titulo)],
    },
    twitter: { card: 'summary_large_image', title: a.titulo, description: descripcion, images: [imagenNota(a.slug, a.titulo).url] },
  };
}

export default async function PaginaNota({ params }: Params) {
  const { slug } = await params;
  const [a, todas, categorias, perfil] = await Promise.all([obtenerArticulo(slug), obtenerArticulos(), obtenerCategorias(), obtenerPerfil()]);
  if (!a) notFound();
  const categoria = nombreCategoria(a.categoria, categorias);
  return (
    <>
      <JsonLd
        datos={grafo(
          schemaArticulo(a, perfil, categoria),
          migas([{ nombre: 'Inicio', ruta: '/' }, { nombre: 'Novedades IA', ruta: '/novedades-ia' }, { nombre: categoria, ruta: rutaCategoria(a.categoria) }, { nombre: a.titulo, ruta: rutaArticulo(a) }]),
        )}
      />
      <VistaArticulo articulo={a} html={markdownAHtml(a.cuerpo)} categorias={categorias} relacionadas={relacionados(a, todas).map(aResumen)} url={`${SITIO_URL}${rutaArticulo(a)}`} perfil={perfil} />
    </>
  );
}
