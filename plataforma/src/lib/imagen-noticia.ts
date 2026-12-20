// Si una noticia no trae imagen, se usa la que el propio medio declara para compartir (og:image).
// Se guarda un día en caché. La imagen se muestra desde el sitio de origen; el sitio no la copia.
import { unstable_cache } from 'next/cache';
import type { Noticia } from './planilla';

const NAVEGADOR =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const CLAVES = ['og:image:secure_url', 'og:image', 'og:image:url', 'twitter:image', 'twitter:image:src'];

function decodificar(s: string): string {
  return s
    .replace(/&amp;/gi, '&')
    .replace(/&#0*38;/g, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#x2f;/gi, '/')
    .replace(/&#0*47;/g, '/');
}

/** Busca la imagen para compartir en el HTML de una nota. Solo devuelve direcciones https. */
export function extraerImagen(html: string, base: string): string | null {
  const metas = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const clave of CLAVES) {
    for (const meta of metas) {
      const nombre = (meta.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i)?.[1] ?? '').trim().toLowerCase();
      if (nombre !== clave) continue;
      const valor = meta.match(/\bcontent\s*=\s*["']([^"']+)["']/i)?.[1];
      if (!valor) continue;
      try {
        const u = new URL(decodificar(valor.trim()), base);
        if (u.protocol === 'http:') u.protocol = 'https:';
        if (u.protocol === 'https:') return u.toString();
      } catch {
        // valor inválido: se prueba el siguiente
      }
    }
  }
  return null;
}

async function leerCabecera(cuerpo: ReadableStream<Uint8Array>, maximo = 400_000): Promise<string> {
  const lector = cuerpo.getReader();
  const decodificador = new TextDecoder();
  let html = '';
  try {
    while (html.length < maximo) {
      const { done, value } = await lector.read();
      if (done) break;
      html += decodificador.decode(value, { stream: true });
      if (/<\/head>/i.test(html)) break;
    }
  } finally {
    lector.cancel().catch(() => {});
  }
  return html;
}

async function buscarImagen(url: string): Promise<string | null> {
  try {
    const r = await fetch(url, {
      headers: { 'user-agent': NAVEGADOR, accept: 'text/html,application/xhtml+xml' },
      redirect: 'follow',
      signal: AbortSignal.timeout(5_000),
      cache: 'no-store',
    });
    if (!r.ok || !r.body) return null;
    return extraerImagen(await leerCabecera(r.body), r.url || url);
  } catch {
    return null;
  }
}

const imagenEnCache = unstable_cache(buscarImagen, ['imagen-noticia-v1'], { revalidate: 86_400 });

/** Completa la imagen de las primeras noticias que no la traen. */
export async function completarImagenes(noticias: Noticia[], cuantas = 40): Promise<Noticia[]> {
  return Promise.all(
    noticias.map(async (n, i) => (n.imagen || i >= cuantas ? n : { ...n, imagen: await imagenEnCache(n.url) })),
  );
}
