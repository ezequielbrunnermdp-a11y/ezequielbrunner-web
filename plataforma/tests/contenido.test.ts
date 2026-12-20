// El contenido verificado del repositorio (lo que ve el sitio sin base de datos y lo que se carga
// en Supabase al principio) tiene que cumplir las reglas del sitio: todo con su fuente, nada que
// presente a Ezequiel como abogado, direcciones válidas y categorías que existan.
import { describe, expect, it } from 'vitest';
import articulos from '@contenido/articulos.json';
import categorias from '@contenido/categorias.json';
import menciones from '@contenido/menciones.json';
import perfil from '@contenido/perfil.json';
import prensa from '@contenido/prensa.json';
import publicacionesJson from '@contenido/publicaciones.json';
import trayectoria from '@contenido/trayectoria.json';
import type { Publicacion } from '@/lib/tipos';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HTTPS = /^https:\/\/[^\s]+$/;
const FECHA = /^\d{4}(-\d{2}(-\d{2})?)?$/;
const unicos = (lista: string[]) => new Set(lista).size === lista.length;
const publicaciones = publicacionesJson as Publicacion[];

describe('Novedades IA', () => {
  it('direcciones válidas y sin repetir', () => {
    expect(articulos.every((a) => SLUG.test(a.slug))).toBe(true);
    expect(unicos(articulos.map((a) => a.slug))).toBe(true);
  });
  it('cada nota tiene categoría existente, tipo y estado válidos', () => {
    const slugs = new Set(categorias.map((c) => c.slug));
    for (const a of articulos) {
      expect(slugs.has(a.categoria as string), a.slug).toBe(true);
      expect(['noticia', 'analisis', 'opinion']).toContain(a.tipo);
      expect(['borrador', 'programado', 'publicado']).toContain(a.estado);
    }
  });
  it('cada nota tiene de dónde sale: texto propio, o el enlace al medio donde se publicó', () => {
    for (const a of articulos) {
      const tieneTexto = Boolean(a.cuerpo?.trim());
      const enOtroMedio = Boolean(a.urlExterna && HTTPS.test(a.urlExterna) && a.medio);
      expect(tieneTexto || enOtroMedio, a.slug).toBe(true);
      if (a.tipo === 'noticia') expect(Boolean(a.fuente && a.fuenteUrl && HTTPS.test(a.fuenteUrl)), a.slug).toBe(true);
    }
  });
  it('a lo sumo una nota principal', () => {
    expect(articulos.filter((a) => a.destacado).length).toBeLessThanOrEqual(1);
  });
});

describe('publicaciones, prensa y menciones', () => {
  it('cada publicación tiene su enlace original', () => {
    for (const p of publicaciones) {
      expect(HTTPS.test(p.url), p.slug).toBe(true);
      expect(SLUG.test(p.slug), p.slug).toBe(true);
      expect(['doctrina', 'investigacion', 'ponencia', 'opinion']).toContain(p.tipo);
      if (p.fecha) expect(FECHA.test(p.fecha), p.slug).toBe(true);
      if (p.pdf) expect(HTTPS.test(p.pdf) || p.pdf.startsWith('/'), p.slug).toBe(true);
    }
    expect(unicos(publicaciones.map((p) => p.slug))).toBe(true);
  });
  it('cada nota de prensa y cada mención tiene su enlace', () => {
    for (const n of [...prensa, ...menciones]) expect(HTTPS.test(n.url), n.titulo).toBe(true);
  });
});

describe('perfil', () => {
  const textos = JSON.stringify({ perfil, trayectoria });

  it('Abogacía figura como carrera en curso', () => {
    expect(perfil.estudios).toMatch(/Estudiante de Abogacía/);
    expect(perfil.aclaracion).toMatch(/no ejerce como abogado/);
  });
  it('no se atribuye títulos que no tiene', () => {
    // «abogado» solo puede aparecer en la aclaración de que no ejerce como tal
    const sinAclaracion = textos.replace(perfil.aclaracion, '');
    expect(sinAclaracion).not.toMatch(/\babogad[oa]\b/i);
    expect(textos).not.toMatch(/\b(Dr\.|Dra\.|Abog\.|Lic\.)\s/);
  });
  it('no ofrece servicios ni contrataciones', () => {
    expect(textos).not.toMatch(/contrat(á|a)me|presupuesto|consultor(í|i)a|asesoramiento personalizado|agend(á|a) una (llamada|reunión)/i);
  });
});
