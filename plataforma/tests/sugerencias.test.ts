import { describe, expect, it } from 'vitest';
import { buscarSugerencias, extracto, leerFuente } from '@/lib/sugerencias';

const RSS = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Fuente</title>
    <item>
      <title>Primera &amp; novedad</title>
      <link>https://ejemplo.com/1</link>
      <description><![CDATA[<p>Un <strong>resumen</strong> con&nbsp;HTML.</p><script>alert(1)</script>]]></description>
      <pubDate>Fri, 18 Dec 2026 10:00:00 GMT</pubDate>
    </item>
    <item>
      <title>Sin enlace web</title>
      <link>ftp://ejemplo.com/2</link>
    </item>
    <item>
      <title>Solo guid</title>
      <guid>https://ejemplo.com/3</guid>
    </item>
  </channel>
</rss>`;

const ATOM = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Laboratorio</title>
  <entry>
    <title type="html">Un anuncio</title>
    <link rel="self" href="https://ejemplo.org/feed/1"/>
    <link rel="alternate" type="text/html" href="https://ejemplo.org/anuncio"/>
    <summary>Breve explicación.</summary>
    <updated>2026-12-17T09:00:00Z</updated>
  </entry>
</feed>`;

const RDF = `<?xml version="1.0"?>
<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <item rdf:about="https://revista.example/a">
    <title>Artículo académico</title>
    <link>https://revista.example/a</link>
    <dc:date>2026-12-16T08:00:00Z</dc:date>
  </item>
</rdf:RDF>`;

describe('lectura de fuentes', () => {
  it('RSS 2.0: título, enlace, fecha y extracto sin HTML', () => {
    const items = leerFuente(RSS, { nombre: 'Fuente' });
    expect(items).toHaveLength(2);
    expect(items[0]).toEqual({
      fuente: 'Fuente',
      titulo: 'Primera & novedad',
      url: 'https://ejemplo.com/1',
      extracto: 'Un resumen con HTML.',
      publicadaEn: '2026-12-18T10:00:00.000Z',
    });
    // el guid sirve de enlace si es una dirección web; los enlaces que no son web se descartan
    expect(items[1]).toMatchObject({ url: 'https://ejemplo.com/3', extracto: null, publicadaEn: null });
  });
  it('Atom: toma el enlace «alternate», no el del feed', () => {
    expect(leerFuente(ATOM, { nombre: 'Lab' })).toEqual([
      { fuente: 'Lab', titulo: 'Un anuncio', url: 'https://ejemplo.org/anuncio', extracto: 'Breve explicación.', publicadaEn: '2026-12-17T09:00:00.000Z' },
    ]);
  });
  it('RSS 1.0 (RDF)', () => {
    expect(leerFuente(RDF, { nombre: 'Revista' })[0]).toMatchObject({ titulo: 'Artículo académico', publicadaEn: '2026-12-16T08:00:00.000Z' });
  });
  it('un documento roto o vacío no rompe nada', () => {
    expect(leerFuente('<rss><channel><item>', { nombre: 'x' })).toEqual([]);
    expect(leerFuente('', { nombre: 'x' })).toEqual([]);
    expect(leerFuente('<html><body>No es un feed</body></html>', { nombre: 'x' })).toEqual([]);
  });
});

describe('extracto', () => {
  it('corta en una palabra completa y marca el corte', () => {
    const texto = 'palabra '.repeat(100);
    const e = extracto(texto, 50);
    expect(e.length).toBeLessThanOrEqual(51);
    expect(e.endsWith('palabra…')).toBe(true);
  });
  it('no corta lo que ya es corto', () => {
    expect(extracto('<p>Hola</p>')).toBe('Hola');
  });
});

describe('búsqueda en varias fuentes', () => {
  const ahora = new Date('2026-12-19T12:00:00Z');
  const respuestas: Record<string, () => Promise<Response>> = {
    'https://a.example/rss': async () => new Response(RSS),
    'https://b.example/atom': async () => new Response(ATOM),
    'https://c.example/rss': async () => new Response('error', { status: 500 }),
    'https://d.example/rss': async () => {
      throw new Error('sin conexión');
    },
  };
  const pedidas: string[] = [];
  const pedir = (async (url: string) => {
    pedidas.push(url);
    return respuestas[url]();
  }) as unknown as typeof fetch;

  it('junta, ordena por fecha, avisa cuáles fallaron y no pide las fuentes inactivas', async () => {
    const { sugerencias, fallidas } = await buscarSugerencias(
      [
        { nombre: 'A', url: 'https://a.example/rss', activa: true },
        { nombre: 'B', url: 'https://b.example/atom', activa: true },
        { nombre: 'C', url: 'https://c.example/rss', activa: true },
        { nombre: 'D', url: 'https://d.example/rss', activa: true },
        { nombre: 'Inactiva', url: 'https://e.example/rss', activa: false },
      ],
      { ahora, pedir, dias: 3 },
    );
    expect(sugerencias.map((s) => s.url)).toEqual(['https://ejemplo.com/1', 'https://ejemplo.org/anuncio', 'https://ejemplo.com/3']);
    expect(fallidas.sort()).toEqual(['C', 'D']);
    expect(pedidas).not.toContain('https://e.example/rss');
  });
  it('descarta lo más viejo que el período pedido y no repite enlaces', async () => {
    const fuentes = [
      { nombre: 'A', url: 'https://a.example/rss', activa: true },
      { nombre: 'A otra vez', url: 'https://a.example/rss', activa: true },
    ];
    // la del 18 a las 10 h (UTC) tiene 26 horas: queda afuera con 1 día y adentro con 2;
    // la que no tiene fecha se conserva; el mismo enlace de dos fuentes aparece una sola vez
    const unDia = await buscarSugerencias(fuentes, { ahora, pedir, dias: 1 });
    expect(unDia.sugerencias.map((s) => s.url)).toEqual(['https://ejemplo.com/3']);
    const dosDias = await buscarSugerencias(fuentes, { ahora, pedir, dias: 2 });
    expect(dosDias.sugerencias.map((s) => s.url)).toEqual(['https://ejemplo.com/1', 'https://ejemplo.com/3']);
  });
});
