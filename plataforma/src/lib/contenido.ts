// Capa de contenido. Con Supabase configurado lee la base de datos (lo que se carga desde el
// panel); sin Supabase, o si la base no responde, usa content/*.json, que tiene la información
// real y verificada del sitio anterior.
import { cache } from 'react';
import articulosJson from '../../content/articulos.json';
import categoriasJson from '../../content/categorias.json';
import laboratorioJson from '../../content/laboratorio.json';
import mencionesJson from '../../content/menciones.json';
import perfilJson from '../../content/perfil.json';
import prensaJson from '../../content/prensa.json';
import publicacionesJson from '../../content/publicaciones.json';
import trayectoriaJson from '../../content/trayectoria.json';
import { claveFecha } from './formato';
import { articuloVisible, ordenarArticulos } from './novedades';
import { clientePublico } from './supabase/publico';
import type { Articulo, Biblioteca, Categoria, Hito, Mencion, NotaPrensa, Perfil, Proyecto, Publicacion } from './tipos';

type Fila = Record<string, unknown>;

const porFecha = <T extends { fecha: string | null }>(a: T, b: T) => claveFecha(b.fecha).localeCompare(claveFecha(a.fecha));
const texto = (v: unknown) => (v == null || v === '' ? null : String(v));
const lista = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function leer<T>(tabla: string, columnas: string, mapear: (f: Fila) => T, ajustar?: (q: any) => any): Promise<T[] | null> {
  const db = clientePublico();
  if (!db) return null;
  try {
    let consulta = db.from(tabla).select(columnas);
    if (ajustar) consulta = ajustar(consulta);
    const { data, error } = await consulta;
    if (error) throw error;
    return ((data ?? []) as unknown as Fila[]).map(mapear);
  } catch (e) {
    console.error(`[contenido] no se pudo leer «${tabla}»; se usa el contenido local`, e);
    return null;
  }
}

// ------------------------------------------------------------------ perfil
export const obtenerPerfil = cache(async (): Promise<Perfil> => {
  const filas = await leer('perfil', 'datos', (f) => f.datos as Perfil, (q) => q.eq('id', 1).limit(1));
  const base = perfilJson as Perfil;
  const desdeBase = filas?.[0];
  // lo que falte en la base se completa con el archivo local
  return desdeBase ? { ...base, ...desdeBase, enlaces: { ...base.enlaces, ...desdeBase.enlaces }, fotos: { ...base.fotos, ...desdeBase.fotos } } : base;
});

// ------------------------------------------------------------------ Novedades IA
export const COLUMNAS_ARTICULO =
  'id,slug,tipo,formato,titulo,bajada,cuerpo,categoria,etiquetas,portada,portada_alt,portada_credito,video,fuente,fuente_url,medio,url_externa,asistida_ia,destacado,estado,publicado_en,actualizado_en';

export const aArticulo = (f: Fila): Articulo => ({
  id: String(f.id),
  slug: String(f.slug),
  tipo: (f.tipo as Articulo['tipo']) ?? 'noticia',
  formato: texto(f.formato),
  titulo: String(f.titulo ?? ''),
  bajada: String(f.bajada ?? ''),
  cuerpo: String(f.cuerpo ?? ''),
  categoria: String(f.categoria ?? ''),
  etiquetas: lista(f.etiquetas),
  portada: texto(f.portada),
  portadaAlt: texto(f.portada_alt),
  portadaCredito: texto(f.portada_credito),
  video: texto(f.video),
  fuente: texto(f.fuente),
  fuenteUrl: texto(f.fuente_url),
  medio: texto(f.medio),
  urlExterna: texto(f.url_externa),
  asistidaIA: Boolean(f.asistida_ia),
  destacado: Boolean(f.destacado),
  estado: (f.estado as Articulo['estado']) ?? 'borrador',
  publicadoEn: texto(f.publicado_en),
  actualizadoEn: texto(f.actualizado_en),
});

export const obtenerArticulos = cache(async (): Promise<Articulo[]> => {
  const ahora = new Date().toISOString();
  const filas = await leer('articulos', COLUMNAS_ARTICULO, aArticulo, (q) =>
    q.in('estado', ['publicado', 'programado']).or(`publicado_en.is.null,publicado_en.lte.${ahora}`).order('publicado_en', { ascending: false, nullsFirst: false }).limit(500),
  );
  const todos = filas ?? (articulosJson as Articulo[]);
  return ordenarArticulos(todos.filter((a) => articuloVisible(a)));
});

export async function obtenerArticulo(slug: string) {
  return (await obtenerArticulos()).find((a) => a.slug === slug) ?? null;
}

export const obtenerCategorias = cache(async (): Promise<Categoria[]> => {
  const filas = await leer('categorias', 'slug,nombre,descripcion,orden', (f) => ({
    slug: String(f.slug), nombre: String(f.nombre), descripcion: String(f.descripcion ?? ''), orden: Number(f.orden ?? 0),
  }));
  return (filas && filas.length ? filas : (categoriasJson as Categoria[])).slice().sort((a, b) => a.orden - b.orden);
});

// ------------------------------------------------------------------ publicaciones
const aPublicacion = (f: Fila): Publicacion => ({
  slug: String(f.slug),
  tipo: f.tipo as Publicacion['tipo'],
  subtipo: texto(f.subtipo),
  titulo: String(f.titulo),
  medio: String(f.medio),
  fecha: texto(f.fecha),
  resumen: texto(f.resumen),
  url: String(f.url ?? ''),
  enlace: texto(f.enlace),
  pdf: texto(f.pdf),
  codigo: texto(f.codigo),
  etiquetas: lista(f.etiquetas),
  idioma: String(f.idioma ?? 'es'),
  distincion: texto(f.distincion),
});

export const obtenerPublicaciones = cache(async (): Promise<Publicacion[]> => {
  const filas = await leer('publicaciones', 'slug,tipo,subtipo,titulo,medio,fecha,resumen,url,enlace,pdf,codigo,etiquetas,idioma,distincion', aPublicacion, (q) => q.eq('visible', true));
  return (filas ?? (publicacionesJson as Publicacion[])).slice().sort(porFecha);
});

export async function obtenerPublicacion(slug: string) {
  return (await obtenerPublicaciones()).find((p) => p.slug === slug && p.tipo !== 'opinion') ?? null;
}

// ------------------------------------------------------------------ prensa, menciones, trayectoria, proyectos
export const obtenerPrensa = cache(async (): Promise<NotaPrensa[]> => {
  const filas = await leer('prensa', 'slug,medio,titulo,fecha,url,tema,tipo', (f) => ({
    slug: String(f.slug), medio: String(f.medio), titulo: String(f.titulo), fecha: texto(f.fecha),
    url: String(f.url), tema: String(f.tema ?? ''), tipo: String(f.tipo ?? 'Nota'),
  }), (q) => q.eq('visible', true));
  return (filas ?? (prensaJson as NotaPrensa[])).slice().sort(porFecha);
});

export const obtenerMenciones = cache(async (): Promise<Mencion[]> => {
  const filas = await leer('menciones', 'slug,titulo,institucion,fecha,descripcion,referencia,url', (f) => ({
    slug: String(f.slug), titulo: String(f.titulo), institucion: String(f.institucion), fecha: texto(f.fecha),
    descripcion: String(f.descripcion ?? ''), referencia: texto(f.referencia), url: String(f.url ?? ''),
  }), (q) => q.eq('visible', true));
  return (filas ?? (mencionesJson as Mencion[])).slice().sort(porFecha);
});

export const obtenerTrayectoria = cache(async (): Promise<Hito[]> => {
  const filas = await leer('trayectoria', 'clave,cuando,orden,ambito,titulo,texto,foto', (f) => ({
    id: String(f.clave), cuando: String(f.cuando), orden: Number(f.orden ?? 0), ambito: String(f.ambito ?? ''),
    titulo: String(f.titulo), texto: String(f.texto ?? ''), foto: texto(f.foto),
  }), (q) => q.eq('visible', true));
  return (filas ?? (trayectoriaJson as Hito[])).slice().sort((a, b) => a.orden - b.orden);
});

export const obtenerProyectos = cache(async (): Promise<Proyecto[]> => {
  const filas = await leer('proyectos', 'slug,nombre,tipo,estado,anio,resumen,detalle,funciones,tecnologia,orden', (f) => ({
    slug: String(f.slug), nombre: String(f.nombre), tipo: String(f.tipo ?? ''), estado: String(f.estado ?? ''),
    anio: String(f.anio ?? ''), resumen: String(f.resumen ?? ''), detalle: String(f.detalle ?? ''),
    funciones: lista(f.funciones), tecnologia: lista(f.tecnologia),
  }), (q) => q.eq('visible', true).order('orden', { ascending: true }));
  return filas ?? (laboratorioJson as Proyecto[]);
});

/** Todo junto, para las páginas que muestran varias cosas. */
export const obtenerBiblioteca = cache(async (): Promise<Biblioteca> => {
  const [perfil, articulos, categorias, publicaciones, menciones, prensa, trayectoria, proyectos] = await Promise.all([
    obtenerPerfil(), obtenerArticulos(), obtenerCategorias(), obtenerPublicaciones(), obtenerMenciones(), obtenerPrensa(), obtenerTrayectoria(), obtenerProyectos(),
  ]);
  return { perfil, articulos, categorias, publicaciones, menciones, prensa, trayectoria, proyectos };
});
