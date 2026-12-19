// Datos estructurados (schema.org) para buscadores. Solo hechos verificables.
import { SITIO_URL } from './config';
import { NOMBRES_TIPO } from './formato';
import { portadaDe, rutaArticulo } from './novedades';
import type { Articulo, Perfil, Publicacion } from './tipos';

export const ID_PERSONA = `${SITIO_URL}/#persona`;
export const ID_SITIO = `${SITIO_URL}/#sitio`;

const absoluta = (ruta: string) => (/^https?:\/\//.test(ruta) ? ruta : `${SITIO_URL}${ruta.startsWith('/') ? '' : '/'}${ruta}`);

/** Fecha ISO para schema.org a partir de 'AAAA', 'AAAA-MM' o 'AAAA-MM-DD'. */
export function fechaSchema(f: string | null | undefined): string | undefined {
  if (!f) return undefined;
  return /^\d{4}(-\d{2}){0,2}$/.test(f) ? f : f;
}

export function persona(perfil: Perfil) {
  return {
    '@type': 'Person',
    '@id': ID_PERSONA,
    name: perfil.nombre,
    alternateName: perfil.nombreCompleto,
    givenName: 'Germán Ezequiel',
    familyName: 'Brunner',
    url: SITIO_URL,
    image: absoluta(perfil.fotos.retrato),
    description: perfil.descripcionCorta,
    jobTitle: perfil.rol,
    hasOccupation: { '@type': 'Occupation', name: perfil.rol, occupationLocation: { '@type': 'City', name: 'Mar del Plata' } },
    affiliation: { '@type': 'CollegeOrUniversity', name: 'Universidad Argentina John F. Kennedy' },
    homeLocation: {
      '@type': 'Place',
      name: perfil.ubicacion,
      address: { '@type': 'PostalAddress', addressLocality: 'Mar del Plata', addressRegion: 'Buenos Aires', addressCountry: 'AR' },
    },
    knowsAbout: ['Inteligencia artificial', 'Transparencia algorítmica', 'Derecho laboral', 'Responsabilidad civil', 'Gestión empresarial', 'Operaciones gastronómicas', 'Automatización de procesos'],
    knowsLanguage: ['es', 'en'],
    sameAs: [perfil.enlaces.linkedin, perfil.enlaces.aboutme, perfil.enlaces.instagram].filter(Boolean),
  };
}

export function sitio(perfil: Perfil) {
  return {
    '@type': 'WebSite',
    '@id': ID_SITIO,
    url: SITIO_URL,
    name: perfil.nombre,
    description: perfil.descripcionCorta,
    inLanguage: 'es-AR',
    publisher: { '@id': ID_PERSONA },
    about: { '@id': ID_PERSONA },
  };
}

export function grafo(...nodos: object[]) {
  return { '@context': 'https://schema.org', '@graph': nodos };
}

export function migas(items: { nombre: string; ruta: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.nombre, item: absoluta(it.ruta) })),
  };
}

export function paginaPerfil(perfil: Perfil) {
  return {
    '@type': 'ProfilePage',
    '@id': `${SITIO_URL}/sobre-mi#pagina`,
    url: `${SITIO_URL}/sobre-mi`,
    name: `${perfil.nombre} · Sobre mí`,
    inLanguage: 'es-AR',
    isPartOf: { '@id': ID_SITIO },
    mainEntity: { '@id': ID_PERSONA },
  };
}

export function publicacionAcademica(p: Publicacion) {
  return {
    '@type': 'ScholarlyArticle',
    '@id': `${SITIO_URL}/publicaciones/${p.slug}#obra`,
    headline: p.titulo.slice(0, 110),
    name: p.titulo,
    author: { '@id': ID_PERSONA },
    datePublished: fechaSchema(p.fecha),
    inLanguage: p.idioma === 'en' ? 'en' : 'es',
    genre: NOMBRES_TIPO[p.tipo],
    keywords: p.etiquetas.join(', ') || undefined,
    publisher: { '@type': 'Organization', name: p.medio },
    url: p.url || undefined,
    mainEntityOfPage: `${SITIO_URL}/publicaciones/${p.slug}`,
    identifier: p.codigo ?? undefined,
    abstract: p.resumen ?? undefined,
    award: p.distincion ?? undefined,
    encoding: p.pdf ? { '@type': 'MediaObject', contentUrl: absoluta(p.pdf), encodingFormat: 'application/pdf' } : undefined,
  };
}

const TIPO_SCHEMA: Record<Articulo['tipo'], string> = {
  noticia: 'NewsArticle',
  analisis: 'AnalysisNewsArticle',
  opinion: 'OpinionNewsArticle',
};

export function articulo(a: Articulo, perfil: Perfil, categoria: string) {
  const url = `${SITIO_URL}${rutaArticulo(a)}`;
  const portada = portadaDe(a);
  return {
    '@type': TIPO_SCHEMA[a.tipo],
    '@id': `${url}#nota`,
    headline: a.titulo.slice(0, 110),
    description: a.bajada || undefined,
    image: [absoluta(portada.src)],
    datePublished: a.publicadoEn ?? undefined,
    dateModified: a.actualizadoEn ?? a.publicadoEn ?? undefined,
    author: { '@id': ID_PERSONA, '@type': 'Person', name: perfil.nombre, url: `${SITIO_URL}/sobre-mi` },
    publisher: a.medio ? { '@type': 'Organization', name: a.medio } : { '@id': ID_PERSONA },
    mainEntityOfPage: url,
    url,
    sameAs: a.urlExterna ?? undefined,
    isBasedOn: a.fuenteUrl ?? undefined,
    articleSection: categoria,
    keywords: a.etiquetas.join(', ') || undefined,
    inLanguage: 'es-AR',
    isAccessibleForFree: true,
    video: a.video ? { '@type': 'VideoObject', name: a.titulo, embedUrl: a.video, uploadDate: a.publicadoEn ?? undefined, thumbnailUrl: absoluta(portada.src), description: a.bajada || a.titulo } : undefined,
  };
}

export function coleccion(nombre: string, ruta: string, descripcion: string, notas: Pick<Articulo, 'slug' | 'titulo'>[]) {
  return {
    '@type': 'CollectionPage',
    '@id': `${SITIO_URL}${ruta}#pagina`,
    url: `${SITIO_URL}${ruta}`,
    name: nombre,
    description: descripcion,
    inLanguage: 'es-AR',
    isPartOf: { '@id': ID_SITIO },
    author: { '@id': ID_PERSONA },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: notas.slice(0, 30).map((n, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITIO_URL}${rutaArticulo(n)}`, name: n.titulo })),
    },
  };
}
