import type { Metadata } from 'next';
import JsonLd from '@/componentes/JsonLd';
import { obtenerArticulos, obtenerCategorias, obtenerPublicaciones } from '@/lib/contenido';
import { hoyEnArgentina } from '@/lib/formato';
import { aResumen } from '@/lib/novedades';
import { coleccion, grafo, migas } from '@/lib/seo';
import VistaNovedades from '@/vistas/VistaNovedades';
import { IMAGEN_SITIO } from '@/lib/compartir';

export const revalidate = 300;

const DESCRIPCION = 'Inteligencia artificial: noticias comentadas, análisis y opinión de Ezequiel Brunner sobre tecnología, derecho y gestión.';

export const metadata: Metadata = {
  title: 'Novedades IA',
  description: DESCRIPCION,
  alternates: { canonical: '/novedades-ia', types: { 'application/rss+xml': '/novedades-ia/rss.xml' } },
  openGraph: { title: 'Novedades IA · Ezequiel Brunner', description: DESCRIPCION, url: '/novedades-ia', images: [IMAGEN_SITIO] },
};

export default async function PaginaNovedades() {
  const [articulos, categorias, publicaciones] = await Promise.all([obtenerArticulos(), obtenerCategorias(), obtenerPublicaciones()]);
  const doctrina = publicaciones.filter((p) => p.tipo !== 'opinion' && p.etiquetas.some((e) => /IA|inteligencia|algor/i.test(e)));
  return (
    <>
      <JsonLd datos={grafo(coleccion('Novedades IA', '/novedades-ia', DESCRIPCION, articulos), migas([{ nombre: 'Inicio', ruta: '/' }, { nombre: 'Novedades IA', ruta: '/novedades-ia' }]))} />
      <VistaNovedades notas={articulos.map(aResumen)} categorias={categorias} categoria={null} doctrina={doctrina} hoy={hoyEnArgentina()} />
    </>
  );
}
