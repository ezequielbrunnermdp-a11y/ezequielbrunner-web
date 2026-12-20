// Datos estructurados (schema.org) para buscadores.
import { SITIO_URL } from './config';
import { fechaIso } from './fechas';
import type { Establecimiento, Publicacion } from './contenido';
import { perfil } from './contenido';
import type { Vacante } from './planilla';

export const ID_PERSONA = `${SITIO_URL}/#persona`;

export function datosPersona() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': ID_PERSONA,
    name: perfil.nombre,
    alternateName: perfil.nombreCompleto,
    url: `${SITIO_URL}/`,
    image: `${SITIO_URL}/img/retrato-720.webp`,
    description: perfil.descripcion,
    jobTitle: perfil.rol,
    knowsAbout: perfil.temas,
    address: { '@type': 'PostalAddress', addressLocality: 'Mar del Plata', addressRegion: 'Buenos Aires', addressCountry: 'AR' },
    sameAs: [perfil.enlaces.linkedin, perfil.enlaces.aboutme],
  };
}

export function datosSitio() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITIO_URL}/#sitio`,
    url: `${SITIO_URL}/`,
    name: perfil.nombre,
    inLanguage: 'es-AR',
    publisher: { '@id': ID_PERSONA },
  };
}

const TIPO_SCHEMA: Record<Publicacion['tipo'], string> = {
  doctrina: 'ScholarlyArticle',
  investigacion: 'ScholarlyArticle',
  ponencia: 'ScholarlyArticle',
  opinion: 'OpinionNewsArticle',
  prensa: 'NewsArticle',
  cita: 'CreativeWork',
};

export function datosPublicaciones(items: Publicacion[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Derecho, IA y publicaciones',
    numberOfItems: items.length,
    itemListElement: items.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': TIPO_SCHEMA[p.tipo],
        headline: p.titulo,
        url: p.url,
        inLanguage: p.idioma,
        datePublished: fechaIso(p.fecha),
        publisher: { '@type': 'Organization', name: p.medio },
        // la autoría solo se declara en los trabajos propios
        ...(p.tipo === 'prensa' || p.tipo === 'cita' ? { mentions: { '@id': ID_PERSONA } } : { author: { '@id': ID_PERSONA } }),
      },
    })),
  };
}

const JORNADAS: [RegExp, string][] = [
  [/completa|full/i, 'FULL_TIME'],
  [/parcial|part|media/i, 'PART_TIME'],
  [/temporada|temporal|evento|eventual/i, 'TEMPORARY'],
  [/pasant/i, 'INTERN'],
];

export function datosVacante(v: Vacante, e: Establecimiento) {
  const tipo = JORNADAS.find(([re]) => re.test(v.jornada ?? ''))?.[1];
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: v.puesto,
    description: `<p>${(v.descripcion || `${v.puesto} en ${e.nombre} (${e.sede}).`).replace(/[<>&]/g, '')}</p><p>Postulación: enviar el CV por correo indicando establecimiento y puesto.</p>`,
    datePosted: v.fecha ?? undefined,
    ...(tipo ? { employmentType: tipo } : {}),
    hiringOrganization: { '@type': 'Organization', name: e.nombre },
    jobLocation: {
      '@type': 'Place',
      name: e.lugar,
      address: { '@type': 'PostalAddress', addressLocality: 'Mar del Plata', addressRegion: 'Buenos Aires', addressCountry: 'AR' },
    },
    directApply: false,
    url: `${SITIO_URL}/trabaja-con-nosotros#${v.id}`,
  };
}
