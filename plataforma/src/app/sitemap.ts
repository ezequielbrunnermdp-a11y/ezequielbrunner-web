import type { MetadataRoute } from 'next';
import { obtenerArticulos, obtenerCategorias, obtenerPublicaciones } from '@/lib/contenido';
import { SITIO_URL } from '@/lib/config';
import { rutaArticulo, rutaCategoria } from '@/lib/novedades';

export const revalidate = 3600;

function fecha(f: string | null | undefined): Date | undefined {
  if (!f) return undefined;
  const d = new Date(f.length === 4 ? `${f}-01-01` : f.length === 7 ? `${f}-01` : f);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articulos, categorias, publicaciones] = await Promise.all([obtenerArticulos(), obtenerCategorias(), obtenerPublicaciones()]);
  const ultima = fecha(articulos[0]?.publicadoEn) ?? new Date();
  return [
    { url: `${SITIO_URL}/`, lastModified: ultima, changeFrequency: 'daily', priority: 1 },
    { url: `${SITIO_URL}/sobre-mi`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITIO_URL}/novedades-ia`, lastModified: ultima, changeFrequency: 'hourly', priority: 0.9 },
    ...categorias.map((c) => ({ url: `${SITIO_URL}${rutaCategoria(c.slug)}`, changeFrequency: 'daily' as const, priority: 0.5 })),
    ...articulos.map((a) => ({ url: `${SITIO_URL}${rutaArticulo(a)}`, lastModified: fecha(a.actualizadoEn ?? a.publicadoEn), changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...publicaciones.filter((p) => p.tipo !== 'opinion').map((p) => ({ url: `${SITIO_URL}/publicaciones/${p.slug}`, lastModified: fecha(p.fecha), changeFrequency: 'yearly' as const, priority: 0.7 })),
    { url: `${SITIO_URL}/privacidad`, changeFrequency: 'yearly', priority: 0.1 },
  ];
}
