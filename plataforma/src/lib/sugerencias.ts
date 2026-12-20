// Lector de fuentes (RSS y Atom) para la bandeja de sugerencias del panel. Solo guarda el título,
// el enlace, la fecha y un extracto breve: nunca el texto completo de la nota original.
// Las sugerencias no se publican: el autor decide si escribe una nota propia citando la fuente.
import { XMLParser } from 'fast-xml-parser';
import type { Fuente, Sugerencia } from './tipos';

export type NuevaSugerencia = Omit<Sugerencia, 'id' | 'estado'>;

const lector = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@',
  textNodeName: '#texto',
  processEntities: true,
  htmlEntities: true,
  trimValues: true,
});

const comoLista = <T>(v: T | T[] | undefined | null): T[] => (v == null ? [] : Array.isArray(v) ? v : [v]);

function textoDe(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (typeof v === 'object' && '#texto' in (v as Record<string, unknown>)) return String((v as Record<string, unknown>)['#texto'] ?? '');
  return '';
}

/** quita etiquetas HTML y espacios de más; corta en una palabra completa */
export function extracto(html: string, max = 320): string {
  const limpio = html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (limpio.length <= max) return limpio;
  const corte = limpio.slice(0, max);
  return `${corte.slice(0, Math.max(corte.lastIndexOf(' '), max - 40)).trim()}…`;
}

function enlaceAtom(v: unknown): string {
  const enlaces = comoLista(v as Record<string, unknown> | Record<string, unknown>[]);
  const alterno = enlaces.find((e) => typeof e === 'object' && (!e['@rel'] || e['@rel'] === 'alternate')) ?? enlaces[0];
  if (typeof alterno === 'string') return alterno;
  return alterno ? String((alterno as Record<string, unknown>)['@href'] ?? '') : '';
}

function fechaISO(v: string): string | null {
  if (!v) return null;
  const f = new Date(v);
  return Number.isNaN(f.getTime()) ? null : f.toISOString();
}

/** Lee un documento RSS 2.0, RSS 1.0 (RDF) o Atom. */
export function leerFuente(xml: string, fuente: Pick<Fuente, 'nombre'>): NuevaSugerencia[] {
  let doc: Record<string, unknown>;
  try {
    doc = lector.parse(xml) as Record<string, unknown>;
  } catch {
    return [];
  }
  const salida: NuevaSugerencia[] = [];
  const rss = doc.rss as Record<string, unknown> | undefined;
  const rdf = doc['rdf:RDF'] as Record<string, unknown> | undefined;
  const atom = doc.feed as Record<string, unknown> | undefined;

  const itemsRss = rss ? comoLista((rss.channel as Record<string, unknown> | undefined)?.item as Record<string, unknown>[]) : rdf ? comoLista(rdf.item as Record<string, unknown>[]) : [];
  for (const it of itemsRss) {
    const url = textoDe(it.link) || textoDe(it.guid);
    const titulo = textoDe(it.title);
    if (!url || !titulo) continue;
    salida.push({
      fuente: fuente.nombre,
      titulo: extracto(titulo, 240),
      url: url.trim(),
      extracto: extracto(textoDe(it.description) || textoDe(it['content:encoded'])) || null,
      publicadaEn: fechaISO(textoDe(it.pubDate) || textoDe(it['dc:date'])),
    });
  }

  if (atom) {
    for (const it of comoLista(atom.entry as Record<string, unknown>[])) {
      const url = enlaceAtom(it.link);
      const titulo = textoDe(it.title);
      if (!url || !titulo) continue;
      salida.push({
        fuente: fuente.nombre,
        titulo: extracto(titulo, 240),
        url: url.trim(),
        extracto: extracto(textoDe(it.summary) || textoDe(it.content)) || null,
        publicadaEn: fechaISO(textoDe(it.published) || textoDe(it.updated)),
      });
    }
  }

  // solo direcciones web normales
  return salida.filter((s) => /^https?:\/\//i.test(s.url));
}

/** Descarga las fuentes activas y devuelve lo publicado en los últimos `dias`. */
export async function buscarSugerencias(
  fuentes: Pick<Fuente, 'nombre' | 'url' | 'activa'>[],
  { dias = 3, ahora = new Date(), pedir = fetch }: { dias?: number; ahora?: Date; pedir?: typeof fetch } = {},
): Promise<{ sugerencias: NuevaSugerencia[]; fallidas: string[] }> {
  const desde = ahora.getTime() - dias * 86_400_000;
  const fallidas: string[] = [];
  const resultados = await Promise.all(
    fuentes
      .filter((f) => f.activa)
      .map(async (f) => {
        try {
          const r = await pedir(f.url, {
            headers: { 'user-agent': 'Mozilla/5.0 (compatible; lector-rss-personal/1.0)', accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9' },
            signal: AbortSignal.timeout(12_000),
          });
          if (!r.ok) throw new Error(String(r.status));
          return leerFuente(await r.text(), f);
        } catch {
          fallidas.push(f.nombre);
          return [];
        }
      }),
  );
  const vistas = new Set<string>();
  const sugerencias = resultados
    .flat()
    .filter((s) => !s.publicadaEn || new Date(s.publicadaEn).getTime() >= desde)
    .filter((s) => (vistas.has(s.url) ? false : (vistas.add(s.url), true)))
    .sort((a, b) => (b.publicadaEn ?? '').localeCompare(a.publicadaEn ?? ''));
  return { sugerencias, fallidas };
}
