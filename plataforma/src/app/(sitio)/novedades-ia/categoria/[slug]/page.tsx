import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JsonLd from '@/componentes/JsonLd';
import { obtenerArticulos, obtenerCategorias } from '@/lib/contenido';
import { hoyEnArgentina } from '@/lib/formato';
import { aResumen, rutaCategoria } from '@/lib/novedades';
import { coleccion, grafo, migas } from '@/lib/seo';
import VistaNovedades from '@/vistas/VistaNovedades';
import { IMAGEN_SITIO } from '@/lib/compartir';

export const revalidate = 300;

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await obtenerCategorias()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const categoria = (await obtenerCategorias()).find((c) => c.slug === slug);
  if (!categoria) return {};
  return {
    title: `${categoria.nombre} · Novedades IA`,
    description: categoria.descripcion,
    alternates: { canonical: rutaCategoria(slug) },
    openGraph: { title: `${categoria.nombre} · Novedades IA`, description: categoria.descripcion, url: rutaCategoria(slug), images: [IMAGEN_SITIO] },
  };
}

export default async function PaginaCategoria({ params }: Params) {
  const { slug } = await params;
  const [articulos, categorias] = await Promise.all([obtenerArticulos(), obtenerCategorias()]);
  const categoria = categorias.find((c) => c.slug === slug);
  if (!categoria) notFound();
  const notas = articulos.filter((a) => a.categoria === slug);
  return (
    <>
      <JsonLd
        datos={grafo(
          coleccion(categoria.nombre, rutaCategoria(slug), categoria.descripcion, notas),
          migas([{ nombre: 'Inicio', ruta: '/' }, { nombre: 'Novedades IA', ruta: '/novedades-ia' }, { nombre: categoria.nombre, ruta: rutaCategoria(slug) }]),
        )}
      />
      <VistaNovedades notas={notas.map(aResumen)} categorias={categorias} categoria={categoria} doctrina={[]} hoy={hoyEnArgentina()} />
    </>
  );
}
