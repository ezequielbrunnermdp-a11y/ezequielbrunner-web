// Canal RSS de Novedades IA (para lectores de noticias y agregadores).
import { SITIO_URL } from '@/lib/config';
import { obtenerArticulos, obtenerCategorias } from '@/lib/contenido';
import { escapar } from '@/lib/formato';
import { nombreCategoria, rutaArticulo } from '@/lib/novedades';

export const revalidate = 300;

export async function GET() {
  const [articulos, categorias] = await Promise.all([obtenerArticulos(), obtenerCategorias()]);
  const items = articulos
    .slice(0, 50)
    .map((a) => {
      const url = `${SITIO_URL}${rutaArticulo(a)}`;
      return `<item><title>${escapar(a.titulo)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid>${a.publicadoEn ? `<pubDate>${new Date(a.publicadoEn).toUTCString()}</pubDate>` : ''}<category>${escapar(nombreCategoria(a.categoria, categorias))}</category><description>${escapar(a.bajada)}</description></item>`;
    })
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Novedades IA · Ezequiel Brunner</title><link>${SITIO_URL}/novedades-ia</link><atom:link href="${SITIO_URL}/novedades-ia/rss.xml" rel="self" type="application/rss+xml"/><description>Inteligencia artificial: noticias comentadas, análisis y opinión.</description><language>es-AR</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
}
