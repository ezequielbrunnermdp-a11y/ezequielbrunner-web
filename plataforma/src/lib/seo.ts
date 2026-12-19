// Datos estructurados (schema.org) para buscadores. Solo hechos verificables.
import { SITIO_URL } from './config';
import { NOMBRES_TIPO } from './formato';
import type { Articulo, Noticia, Perfil, Proyecto, Publicacion } from './tipos';

export const ID_PERSONA = `${SITIO_URL}/#persona`;
export const ID_SITIO = `${SITIO_URL}/#sitio`;

/** Fecha ISO para schema.org a partir de 'AAAA', 'AAAA-MM' o 'AAAA-MM-DD'. */
export function fechaSchema(f: string | null | undefined): string | undefined {
  if (!f) return undefined;
  return /^\d{4}(-\d{2}){0,2}$/.test(f) ? f : f.slice(0, 10);
}

export function persona(perfil: Perfil) {
  return {
    '@type': 'Person',
    '@id': ID_PERSONA,
    name: perfil.nombre,
    alternateName: [perfil.nombreCompleto, 'Germán Ezequiel Brunner'].filter((v, i, a) => a.indexOf(v) === i),
    givenName: 'Germán Ezequiel',
    familyName: 'Brunner',
    url: SITIO_URL,
    image: `${SITIO_URL}/img/retrato-bn-697.webp`,
    description: perfil.descripcionCorta,
    jobTitle: perfil.rol,
    hasOccupation: { '@type': 'Occupation', name: perfil.rol, occupationLocation: { '@type': 'City', name: 'Mar del Plata' } },
    homeLocation: {
      '@type': 'Place',
      name: perfil.ubicacion,
      address: { '@type': 'PostalAddress', addressLocality: 'Mar del Plata', addressRegion: 'Buenos Aires', addressCountry: 'AR' },
    },
    knowsAbout: ['Gestión empresarial', 'Operaciones gastronómicas', 'Derecho laboral', 'Derecho empresarial', 'Responsabilidad civil', 'Inteligencia artificial', 'Automatización de procesos'],
    knowsLanguage: 'es',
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
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.nombre, item: `${SITIO_URL}${it.ruta}` })),
  };
}

export function paginaPerfil(perfil: Perfil) {
  return {
    '@type': 'ProfilePage',
    '@id': `${SITIO_URL}/ezequiel-brunner#pagina`,
    url: `${SITIO_URL}/ezequiel-brunner`,
    name: `${perfil.nombre} · Trayectoria, doctrina y publicaciones`,
    inLanguage: 'es-AR',
    isPartOf: { '@id': ID_SITIO },
    mainEntity: { '@id': ID_PERSONA },
  };
}

export function publicacionAcademica(p: Publicacion) {
  return {
    '@type': p.tipo === 'opinion' ? 'OpinionNewsArticle' : 'ScholarlyArticle',
    '@id': `${SITIO_URL}/publicaciones/${p.slug}#obra`,
    headline: p.titulo.slice(0, 110),
    name: p.titulo,
    author: { '@id': ID_PERSONA },
    datePublished: fechaSchema(p.fecha),
    inLanguage: p.idioma === 'en' ? 'en' : 'es',
    genre: NOMBRES_TIPO[p.tipo],
    keywords: p.etiquetas.join(', ') || undefined,
    publisher: { '@type': 'Organization', name: p.medio },
    url: p.url,
    mainEntityOfPage: `${SITIO_URL}/publicaciones/${p.slug}`,
    identifier: p.codigo ?? undefined,
    abstract: p.resumen ?? undefined,
    award: p.distincion ?? undefined,
  };
}

/** Opinión publicada en otro medio: la ficha enlaza al texto completo. */
export function opinion(p: Publicacion) {
  return {
    '@type': 'OpinionNewsArticle',
    headline: p.titulo.slice(0, 110),
    author: { '@id': ID_PERSONA },
    datePublished: fechaSchema(p.fecha),
    publisher: { '@type': 'Organization', name: p.medio },
    url: `${SITIO_URL}/actualidad/${p.slug}`,
    sameAs: p.url,
    inLanguage: 'es',
    articleSection: 'La mirada de Ezequiel',
  };
}

/** Artículo escrito en la plataforma por Ezequiel Brunner. */
export function articuloPropio(a: Articulo) {
  return {
    '@type': 'Article',
    headline: a.titulo.slice(0, 110),
    description: a.bajada,
    author: { '@id': ID_PERSONA },
    publisher: { '@id': ID_PERSONA },
    datePublished: a.publicadoEn,
    url: `${SITIO_URL}/actualidad/${a.slug}`,
    inLanguage: 'es-AR',
    articleSection: 'La mirada de Ezequiel',
    image: a.portada ?? undefined,
  };
}

/**
 * Resumen de una noticia externa. El autor es el medio de origen: el resumen no se
 * atribuye a Ezequiel Brunner.
 */
export function noticia(n: Noticia) {
  return {
    '@type': 'NewsArticle',
    headline: n.titulo.slice(0, 110),
    description: n.resumen,
    datePublished: n.publicadaEn,
    author: { '@type': 'Organization', name: n.fuente, url: n.fuenteUrl },
    isBasedOn: n.fuenteUrl,
    publisher: { '@id': ID_SITIO },
    url: `${SITIO_URL}/actualidad/${n.slug}`,
    inLanguage: 'es-AR',
    articleSection: n.seccion === 'ia' ? 'Inteligencia artificial' : n.categoria,
  };
}

export function proyecto(p: Proyecto) {
  return {
    '@type': 'CreativeWork',
    name: p.nombre,
    description: p.resumen,
    creator: { '@id': ID_PERSONA },
    dateCreated: /^\d{4}$/.test(p.anio) ? p.anio : undefined,
    keywords: p.tecnologia.join(', '),
    url: `${SITIO_URL}/inteligencia-artificial/laboratorio/${p.slug}`,
  };
}
