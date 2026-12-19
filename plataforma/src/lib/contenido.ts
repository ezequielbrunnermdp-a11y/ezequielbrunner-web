// Capa de contenido. Con Supabase configurado lee la base de datos (lo que se carga desde
// el panel); sin Supabase, o si la base no responde, usa los archivos de content/*.json,
// que tienen la información real verificada del sitio anterior.
import { cache } from 'react';
import fuentesJson from '../../content/fuentes.json';
import hitosIAJson from '../../content/ia-hitos.json';
import laboratorioJson from '../../content/laboratorio.json';
import mencionesJson from '../../content/menciones.json';
import noticiasJson from '../../content/noticias.json';
import perfilJson from '../../content/perfil.json';
import prensaJson from '../../content/prensa.json';
import publicacionesJson from '../../content/publicaciones.json';
import trayectoriaJson from '../../content/trayectoria.json';
import { claveFecha } from './formato';
import { clientePublico } from './supabase/publico';
import type { Articulo, Fuente, Hito, HitoIA, Mencion, Noticia, NotaPrensa, Perfil, Proyecto, Publicacion } from './tipos';

type Fila = Record<string, unknown>;

const porFecha = <T extends { fecha: string | null }>(a: T, b: T) => claveFecha(b.fecha).localeCompare(claveFecha(a.fecha));
const texto = (v: unknown) => (v == null ? null : String(v));
const lista = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);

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
    console.error(`[contenido] no se pudo leer ${tabla}; se usa el contenido local`, e);
    return null;
  }
}

// ------------------------------------------------------------------ perfil
export const obtenerPerfil = cache(async (): Promise<Perfil> => {
  const filas = await leer('perfil', 'datos', (f) => f.datos as Perfil, (q) => q.eq('id', 1).limit(1));
  return filas?.[0] ?? (perfilJson as Perfil);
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
  url: String(f.url),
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
  return (await obtenerPublicaciones()).find((p) => p.slug === slug) ?? null;
}

export async function obtenerOpiniones() {
  return (await obtenerPublicaciones()).filter((p) => p.tipo === 'opinion');
}

export async function obtenerAcademicas() {
  return (await obtenerPublicaciones()).filter((p) => p.tipo !== 'opinion');
}

// ------------------------------------------------------------------ prensa, menciones, trayectoria
export const obtenerPrensa = cache(async (): Promise<NotaPrensa[]> => {
  const filas = await leer('prensa', 'slug,medio,titulo,fecha,url,tema,tipo,imagen', (f) => ({
    slug: String(f.slug), medio: String(f.medio), titulo: String(f.titulo), fecha: texto(f.fecha),
    url: String(f.url), tema: String(f.tema ?? ''), tipo: String(f.tipo ?? 'Nota'), imagen: texto(f.imagen),
  }), (q) => q.eq('visible', true));
  return (filas ?? (prensaJson as NotaPrensa[])).slice().sort(porFecha);
});

export const obtenerMenciones = cache(async (): Promise<Mencion[]> => {
  const filas = await leer('menciones', 'slug,titulo,institucion,fecha,descripcion,referencia,url', (f) => ({
    slug: String(f.slug), titulo: String(f.titulo), institucion: String(f.institucion), fecha: texto(f.fecha),
    descripcion: String(f.descripcion ?? ''), referencia: texto(f.referencia), url: String(f.url),
  }), (q) => q.eq('visible', true));
  return (filas ?? (mencionesJson as Mencion[])).slice().sort(porFecha);
});

export const obtenerTrayectoria = cache(async (): Promise<Hito[]> => {
  const filas = await leer('trayectoria', 'clave,cuando,orden,ambito,titulo,texto,foto', (f) => ({
    id: String(f.clave), cuando: String(f.cuando), orden: Number(f.orden ?? 0), ambito: String(f.ambito ?? ''),
    titulo: String(f.titulo), texto: String(f.texto ?? ''), foto: f.foto ? String(f.foto) : undefined,
  }), (q) => q.eq('visible', true));
  return (filas ?? (trayectoriaJson as Hito[])).slice().sort((a, b) => a.orden - b.orden);
});

// ------------------------------------------------------------------ laboratorio e historia de la IA
export const obtenerProyectos = cache(async (): Promise<Proyecto[]> => {
  const filas = await leer('proyectos', 'slug,nombre,tipo,estado,anio,resumen,detalle,funciones,tecnologia,figura,demo,orden', (f) => ({
    slug: String(f.slug), nombre: String(f.nombre), tipo: String(f.tipo ?? ''), estado: String(f.estado ?? ''),
    anio: String(f.anio ?? ''), resumen: String(f.resumen ?? ''), detalle: String(f.detalle ?? ''),
    funciones: lista(f.funciones), tecnologia: lista(f.tecnologia), figura: String(f.figura ?? 'modulos'),
    demo: f.demo ? String(f.demo) : undefined,
  }), (q) => q.eq('visible', true).order('orden', { ascending: true }));
  return filas ?? (laboratorioJson as Proyecto[]);
});

export async function obtenerProyecto(slug: string) {
  return (await obtenerProyectos()).find((p) => p.slug === slug) ?? null;
}

export const obtenerHitosIA = cache(async (): Promise<HitoIA[]> => {
  const filas = await leer('hitos_ia', 'anio,titulo,texto,orden', (f) => ({
    anio: String(f.anio), titulo: String(f.titulo), texto: String(f.texto ?? ''),
  }), (q) => q.order('orden', { ascending: true }));
  return filas ?? (hitosIAJson as HitoIA[]);
});

export const obtenerFuentes = cache(async (): Promise<Fuente[]> => {
  const filas = await leer('fuentes', 'id,nombre,url,seccion,temas,idioma,activa', (f) => ({
    id: String(f.id), nombre: String(f.nombre), url: String(f.url), seccion: f.seccion as Fuente['seccion'],
    temas: lista(f.temas), idioma: String(f.idioma ?? 'es'), activa: Boolean(f.activa),
  }));
  return filas ?? (fuentesJson as Fuente[]);
});

// ------------------------------------------------------------------ noticias externas (resumidas)
const aNoticia = (f: Fila): Noticia => ({
  id: String(f.id), slug: String(f.slug), seccion: f.seccion as Noticia['seccion'], categoria: String(f.categoria ?? ''),
  temas: lista(f.temas), titulo: String(f.titulo), resumen: String(f.resumen ?? ''), fuente: String(f.fuente),
  fuenteUrl: String(f.fuente_url), autorOriginal: texto(f.autor_original), publicadaEn: String(f.publicada_en),
  estado: f.estado as Noticia['estado'], publicarDesde: texto(f.publicar_desde), resumenIA: Boolean(f.resumen_ia),
});

/** Visible: publicada, o aprobada con fecha de publicación ya cumplida. */
export function noticiaVisible(n: Pick<Noticia, 'estado' | 'publicarDesde'>, ahora = new Date()) {
  if (n.estado === 'publicada') return true;
  return n.estado === 'aprobada' && !!n.publicarDesde && new Date(n.publicarDesde) <= ahora;
}

export const obtenerNoticias = cache(async (): Promise<Noticia[]> => {
  const ahora = new Date().toISOString();
  const filas = await leer(
    'noticias',
    'id,slug,seccion,categoria,temas,titulo,resumen,fuente,fuente_url,autor_original,publicada_en,estado,publicar_desde,resumen_ia',
    aNoticia,
    (q) => q.or(`estado.eq.publicada,and(estado.eq.aprobada,publicar_desde.lte.${ahora})`).order('publicada_en', { ascending: false }).limit(240),
  );
  const todas = filas ?? (noticiasJson as Noticia[]);
  return todas.filter((n) => noticiaVisible(n)).sort((a, b) => b.publicadaEn.localeCompare(a.publicadaEn));
});

export async function obtenerNoticia(slug: string) {
  return (await obtenerNoticias()).find((n) => n.slug === slug) ?? null;
}

// ------------------------------------------------------------------ artículos propios (La mirada de Ezequiel)
export const obtenerArticulos = cache(async (): Promise<Articulo[]> => {
  const ahora = new Date().toISOString();
  const filas = await leer('articulos', 'slug,titulo,bajada,cuerpo,categoria,portada,publicado_en,estado', (f) => ({
    slug: String(f.slug), titulo: String(f.titulo), bajada: String(f.bajada ?? ''), cuerpo: String(f.cuerpo ?? ''),
    categoria: String(f.categoria ?? 'Opinión'), portada: texto(f.portada), publicadoEn: String(f.publicado_en),
    estado: f.estado as Articulo['estado'],
  }), (q) => q.or(`estado.eq.publicado,and(estado.eq.programado,publicado_en.lte.${ahora})`).order('publicado_en', { ascending: false }));
  return filas ?? [];
});

export async function obtenerArticulo(slug: string) {
  return (await obtenerArticulos()).find((a) => a.slug === slug) ?? null;
}
