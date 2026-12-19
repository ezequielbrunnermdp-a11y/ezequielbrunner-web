import type { MetadataRoute } from 'next';
import { obtenerArticulos, obtenerNoticias, obtenerOpiniones, obtenerProyectos, obtenerPublicaciones } from '@/lib/contenido';
import { SITIO_URL } from '@/lib/config';

export const revalidate = 3600;

function fechaValida(f: string | null | undefined): Date | undefined {
  if (!f) return undefined;
  const d = new Date(f.length === 4 ? `${f}-01-01` : f.length === 7 ? `${f}-01` : f);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [publicaciones, opiniones, articulos, noticias, proyectos] = await Promise.all([obtenerPublicaciones(), obtenerOpiniones(), obtenerArticulos(), obtenerNoticias(), obtenerProyectos()]);
  const ahora = new Date();
  const fijas: MetadataRoute.Sitemap = [
    { url: `${SITIO_URL}/`, lastModified: ahora, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITIO_URL}/ezequiel-brunner`, lastModified: ahora, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITIO_URL}/publicaciones`, lastModified: ahora, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITIO_URL}/actualidad`, lastModified: ahora, changeFrequency: 'hourly', priority: 0.8 },
    { url: `${SITIO_URL}/inteligencia-artificial`, lastModified: ahora, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITIO_URL}/privacidad`, changeFrequency: 'yearly', priority: 0.2 },
  ];
  return [
    ...fijas,
    ...publicaciones.filter((p) => p.tipo !== 'opinion').map((p) => ({ url: `${SITIO_URL}/publicaciones/${p.slug}`, lastModified: fechaValida(p.fecha), changeFrequency: 'yearly' as const, priority: 0.7 })),
    ...opiniones.map((o) => ({ url: `${SITIO_URL}/actualidad/${o.slug}`, lastModified: fechaValida(o.fecha), changeFrequency: 'yearly' as const, priority: 0.6 })),
    ...articulos.map((a) => ({ url: `${SITIO_URL}/actualidad/${a.slug}`, lastModified: fechaValida(a.publicadoEn), changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...noticias.map((n) => ({ url: `${SITIO_URL}/actualidad/${n.slug}`, lastModified: fechaValida(n.publicadaEn), changeFrequency: 'monthly' as const, priority: 0.4 })),
    ...proyectos.map((p) => ({ url: `${SITIO_URL}/inteligencia-artificial/laboratorio/${p.slug}`, changeFrequency: 'monthly' as const, priority: 0.5 })),
  ];
}
