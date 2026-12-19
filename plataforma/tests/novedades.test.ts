import { describe, expect, it } from 'vitest';
import {
  articuloVisible,
  CANTIDAD_ESTUDIOS,
  etiquetaTipo,
  minutos,
  ordenarArticulos,
  portadaDe,
  principal,
  relacionados,
  videoIncrustado,
} from '@/lib/novedades';

const ahora = new Date('2026-12-19T15:00:00Z');

describe('qué nota se ve en el sitio', () => {
  it('un borrador nunca se ve', () => {
    expect(articuloVisible({ estado: 'borrador', publicadoEn: '2020-01-01T00:00:00Z' }, ahora)).toBe(false);
  });
  it('una publicada sin fecha conocida se ve', () => {
    expect(articuloVisible({ estado: 'publicado', publicadoEn: null }, ahora)).toBe(true);
  });
  it('una programada sin fecha no se ve', () => {
    expect(articuloVisible({ estado: 'programado', publicadoEn: null }, ahora)).toBe(false);
  });
  it('una programada aparece recién cuando llega su hora', () => {
    expect(articuloVisible({ estado: 'programado', publicadoEn: '2026-12-19T14:59:00Z' }, ahora)).toBe(true);
    expect(articuloVisible({ estado: 'programado', publicadoEn: '2026-12-19T15:01:00Z' }, ahora)).toBe(false);
  });
  it('una publicada con fecha futura espera a esa fecha (igual que la regla de la base)', () => {
    expect(articuloVisible({ estado: 'publicado', publicadoEn: '2027-01-01T00:00:00Z' }, ahora)).toBe(false);
  });
});

describe('orden y nota principal', () => {
  const notas = [
    { slug: 'vieja', publicadoEn: '2025-01-01T00:00:00Z', destacado: false, categoria: 'a' },
    { slug: 'sin-fecha', publicadoEn: null, destacado: false, categoria: 'b' },
    { slug: 'nueva', publicadoEn: '2026-06-01T00:00:00Z', destacado: false, categoria: 'a' },
    { slug: 'media', publicadoEn: '2025-09-01T00:00:00Z', destacado: true, categoria: 'b' },
  ];

  it('ordena de la más nueva a la más vieja y deja las sin fecha al final', () => {
    expect(ordenarArticulos(notas).map((n) => n.slug)).toEqual(['nueva', 'media', 'vieja', 'sin-fecha']);
  });
  it('no modifica la lista original', () => {
    const copia = notas.map((n) => n.slug);
    ordenarArticulos(notas);
    expect(notas.map((n) => n.slug)).toEqual(copia);
  });
  it('la principal es la destacada; si no hay, la primera', () => {
    expect(principal(ordenarArticulos(notas))?.slug).toBe('media');
    expect(principal(ordenarArticulos(notas.map((n) => ({ ...n, destacado: false }))))?.slug).toBe('nueva');
    expect(principal([])).toBeNull();
  });
  it('relacionadas: primero las de la misma categoría, nunca la misma nota', () => {
    const r = relacionados(notas[0], ordenarArticulos(notas), 3).map((n) => n.slug);
    expect(r).toEqual(['nueva', 'media', 'sin-fecha']);
    expect(r).not.toContain('vieja');
  });
});

describe('datos de cada nota', () => {
  it('sin cuerpo (texto completo en otro medio) no hay tiempo de lectura', () => {
    expect(minutos({ cuerpo: '', bajada: 'Una bajada' })).toBeNull();
    expect(minutos({ cuerpo: 'palabra '.repeat(660), bajada: '' })).toBe(3);
  });
  it('el formato propio reemplaza al nombre del tipo', () => {
    expect(etiquetaTipo({ tipo: 'opinion', formato: 'Carta al director' })).toBe('Carta al director');
    expect(etiquetaTipo({ tipo: 'analisis', formato: null })).toBe('Análisis');
  });
  it('sin foto propia, cada nota recibe siempre el mismo estudio en metal', () => {
    const base = { slug: 'una-nota', portada: null, portadaAlt: null, portadaCredito: null, titulo: 'Una nota' };
    const a = portadaDe(base);
    const b = portadaDe(base);
    expect(a).toEqual(b);
    expect(a.estudio).toBe(true);
    const n = Number(a.src.match(/estudio-(\d{2})-1600/)?.[1]);
    expect(n).toBeGreaterThanOrEqual(1);
    expect(n).toBeLessThanOrEqual(CANTIDAD_ESTUDIOS);
    expect(a.credito).toBe(`Estudio en metal n.º ${n}`);
  });
  it('con foto propia usa esa foto y su crédito', () => {
    const p = portadaDe({ slug: 'x', portada: 'https://ejemplo.com/f.jpg', portadaAlt: 'Una sala', portadaCredito: 'Foto: Ana', titulo: 'x' });
    expect(p).toMatchObject({ src: 'https://ejemplo.com/f.jpg', alt: 'Una sala', credito: 'Foto: Ana', estudio: false });
  });
});

describe('videos', () => {
  it.each([
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://youtu.be/dQw4w9WgXcQ?t=30', 'dQw4w9WgXcQ'],
    ['https://m.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://www.youtube.com/shorts/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://www.youtube.com/embed/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
  ])('YouTube %s → sin cookies', (url, id) => {
    const v = videoIncrustado(url);
    expect(v?.proveedor).toBe('YouTube');
    expect(v?.src.startsWith(`https://www.youtube-nocookie.com/embed/${id}`)).toBe(true);
  });
  it('Vimeo', () => {
    expect(videoIncrustado('https://vimeo.com/76979871')).toMatchObject({ proveedor: 'Vimeo', id: '76979871' });
  });
  it.each(['', 'no es un enlace', 'https://ejemplo.com/video', 'javascript:alert(1)', 'https://www.youtube.com/watch?v=<script>'])('rechaza %s', (url) => {
    expect(videoIncrustado(url)).toBeNull();
  });
});
