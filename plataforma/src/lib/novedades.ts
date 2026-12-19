// Reglas de Novedades IA que no dependen de dónde vienen los datos: qué se ve, en qué orden,
// qué va en portada, qué es relacionado. Las usan el sitio, el panel y la vista previa.
import { minutosLectura } from './formato';
import { textoPlano } from './markdown';
import type { Articulo, Categoria } from './tipos';

export const NOMBRE_TIPO: Record<Articulo['tipo'], string> = {
  noticia: 'Noticia',
  analisis: 'Análisis',
  opinion: 'Opinión',
};

export const rutaArticulo = (a: Pick<Articulo, 'slug'>) => `/novedades-ia/${a.slug}`;
export const rutaCategoria = (slug: string) => `/novedades-ia/categoria/${slug}`;

/** Publicada, o programada con la hora ya cumplida. Los borradores nunca se ven. */
export function articuloVisible(a: Pick<Articulo, 'estado' | 'publicadoEn'>, ahora = new Date()): boolean {
  if (a.estado === 'borrador') return false;
  if (!a.publicadoEn) return a.estado === 'publicado';
  return new Date(a.publicadoEn).getTime() <= ahora.getTime();
}

/** Más nuevas primero; las que no tienen fecha conocida, al final. */
export function ordenarArticulos<T extends Pick<Articulo, 'publicadoEn'>>(lista: T[]): T[] {
  return lista.slice().sort((a, b) => {
    if (!a.publicadoEn) return b.publicadoEn ? 1 : 0;
    if (!b.publicadoEn) return -1;
    return new Date(b.publicadoEn).getTime() - new Date(a.publicadoEn).getTime();
  });
}

/** La nota principal: la destacada más reciente; si no hay, la más reciente. */
export function principal<T extends Pick<Articulo, 'destacado'>>(lista: T[]): T | null {
  return lista.find((a) => a.destacado) ?? lista[0] ?? null;
}

export function relacionados<T extends Pick<Articulo, 'slug' | 'categoria'>>(a: Pick<Articulo, 'slug' | 'categoria'>, lista: T[], n = 3): T[] {
  const otras = lista.filter((x) => x.slug !== a.slug);
  const misma = otras.filter((x) => x.categoria === a.categoria);
  const resto = otras.filter((x) => x.categoria !== a.categoria);
  return [...misma, ...resto].slice(0, n);
}

/** Minutos de lectura; null cuando el texto completo está en otro medio. */
export function minutos(a: Pick<Articulo, 'cuerpo' | 'bajada'>): number | null {
  if (!a.cuerpo?.trim()) return null;
  return minutosLectura(`${a.bajada} ${textoPlano(a.cuerpo)}`);
}

export function etiquetaTipo(a: Pick<Articulo, 'tipo' | 'formato'>): string {
  return a.formato?.trim() || NOMBRE_TIPO[a.tipo];
}

export function nombreCategoria(slug: string, categorias: Categoria[]): string {
  return categorias.find((c) => c.slug === slug)?.nombre ?? 'Inteligencia artificial';
}

// ---------------------------------------------------------------- portadas
// Cuando una nota no tiene foto propia, lleva un «estudio en metal»: una toma de la misma
// escultura de la portada, renderizada con otra luz y otro ángulo. Nunca fotos de terceros.
export const CANTIDAD_ESTUDIOS = 12;

function hash(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type Portada = { src: string; srcSet?: string; alt: string; credito: string | null; estudio: boolean };

export function portadaDe(a: Pick<Articulo, 'slug' | 'portada' | 'portadaAlt' | 'portadaCredito' | 'titulo'>): Portada {
  if (a.portada) {
    return { src: a.portada, alt: a.portadaAlt || '', credito: a.portadaCredito, estudio: false };
  }
  const n = (hash(a.slug) % CANTIDAD_ESTUDIOS) + 1;
  const id = String(n).padStart(2, '0');
  return {
    src: `/img/estudios/estudio-${id}-1600.webp`,
    srcSet: `/img/estudios/estudio-${id}-800.webp 800w, /img/estudios/estudio-${id}-1600.webp 1600w`,
    alt: '',
    credito: `Estudio en metal n.º ${n}`,
    estudio: true,
  };
}

// ---------------------------------------------------------------- video
/** Convierte un enlace de YouTube o Vimeo en la dirección para incrustar (sin cookies de YouTube). */
export function videoIncrustado(url: string | null | undefined): { src: string; proveedor: 'YouTube' | 'Vimeo'; id: string } | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    let id: string | null = null;
    if (host === 'youtu.be') id = u.pathname.slice(1);
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      id = u.searchParams.get('v') ?? u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{6,})/)?.[1] ?? null;
    }
    if (id && /^[\w-]{6,20}$/.test(id)) return { src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`, proveedor: 'YouTube', id };
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const v = u.pathname.match(/(\d{6,})/)?.[1];
      if (v) return { src: `https://player.vimeo.com/video/${v}?autoplay=1&dnt=1`, proveedor: 'Vimeo', id: v };
    }
  } catch {
    /* enlace inválido */
  }
  return null;
}

/** Lo que viaja al navegador para listar y buscar (sin el cuerpo completo). */
export type ResumenNota = Omit<Articulo, 'cuerpo'> & { lectura: number | null; texto: string };

export function aResumen(a: Articulo): ResumenNota {
  const { cuerpo, ...resto } = a;
  return { ...resto, lectura: minutos(a), texto: textoPlano(cuerpo).slice(0, 700) };
}
