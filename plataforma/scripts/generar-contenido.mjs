// Convierte las publicaciones y la prensa ya verificadas del sitio anterior
// (tools/sitegen/data/publicaciones.json) al modelo de contenido de la plataforma.
// Uso: node scripts/generar-contenido.mjs
// Escribe content/publicaciones.json, content/prensa.json y content/menciones.json.
// No inventa nada: cada registro sale de un enlace original ya publicado.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const origen = JSON.parse(readFileSync(join(raiz, '..', 'tools', 'sitegen', 'data', 'publicaciones.json'), 'utf8'));

export function slugify(texto) {
  return texto
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[«»"“”'’¿?¡!:;.,()]/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .split('-').slice(0, 9).join('-');
}

// '2024-00-00' → '2024'; '2026-04-00' → '2026-04'; '' → null
function fecha(f) {
  if (!f) return null;
  const [a, m, d] = f.split('-');
  if (!m || m === '00') return a;
  if (!d || d === '00') return `${a}-${m}`;
  return `${a}-${m}-${d}`;
}

const codigoSaij = (url) => (url.match(/dacf\d{6}/i) || [null])[0]?.toUpperCase() ?? null;
const vistos = new Set();
const unico = (slug) => { let s = slug, i = 2; while (vistos.has(s)) s = `${slug}-${i++}`; vistos.add(s); return s; };

// ---------------------------------------------------------------- publicaciones propias
const publicaciones = [];
const tipoDoctrina = { Doctrina: 'doctrina', Investigación: 'investigacion', 'Congreso académico': 'ponencia' };
const medioDoctrina = { SAIJ: 'SAIJ', Investigación: 'SSRN', 'Congreso académico': 'Universidad Kennedy', 'Derecho Laboral': 'SAIJ' };

for (const d of origen.doctrina) {
  // La doctrina sobre certificados médicos se publicó en SAIJ; el único enlace verificado es su reseña de prensa.
  const soloResena = /elretratodehoy/.test(d.href);
  const temas = { 'Derecho / Publicación jurídica': 'IA y Derecho', 'Derecho e Inteligencia Artificial': 'IA y Derecho', 'IA y Derecho': 'IA y Derecho', 'Derecho Laboral': 'Derecho Laboral' };
  const etiquetas = [temas[d.tag]].filter(Boolean);
  publicaciones.push({
    slug: unico(slugify(d.title)),
    tipo: tipoDoctrina[d.kind] ?? 'doctrina',
    titulo: d.title,
    medio: medioDoctrina[d.outlet] ?? d.outlet,
    // Derecho Laboral es el tema; la publicación es de SAIJ
    // de la que solo hay reseña se conoce el año; el 3 de julio es la fecha de la reseña
    fecha: soloResena ? fecha(d.date).slice(0, 4) : fecha(d.date),
    resumen: (d.paras && d.paras[0]) || null,
    url: d.href.replace(/[?&]utm_source=chatgpt\.com/, ''),
    enlace: soloResena ? 'Reseña en El Retrato de Hoy' : null,
    pdf: null,
    codigo: codigoSaij(d.href),
    etiquetas: etiquetas.length ? etiquetas : (/laboral|sanci|licencia|salud|certificad|inculpable/i.test(d.title) ? ['Derecho Laboral'] : ['IA y Derecho']),
    idioma: /^[A-Z][a-z]+ [A-Z][a-z]+ as a /.test(d.title) || /Transparency|Requirement/.test(d.title) ? 'en' : 'es',
    distincion: d.tag === 'Ponencia premiada' ? 'Ponencia premiada' : null,
  });
}

// Artículos de opinión y cartas firmadas: son «La mirada de Ezequiel».
for (const m of origen.medios) {
  if (!m.authored) continue;
  publicaciones.push({
    slug: unico(slugify(m.title)),
    tipo: 'opinion',
    subtipo: m.kind, // Artículo de autor · Carta al director · Carta de autor
    titulo: m.title,
    medio: m.outlet,
    fecha: fecha(m.date),
    resumen: null,
    url: m.href,
    enlace: null,
    pdf: null,
    codigo: null,
    etiquetas: [/laboral|certificado|médic/i.test(m.title) ? 'Derecho Laboral' : /odio|delegados/i.test(m.title) ? 'Sociedad' : 'IA y Derecho'],
    idioma: 'es',
    distincion: null,
  });
}

// ---------------------------------------------------------------- prensa (notas de terceros)
const prensa = [];
for (const m of [...origen.medios.filter((x) => !x.authored), ...origen.gastro]) {
  if (m.outlet === 'Instagram') continue; // publicación genérica, sin descripción verificable
  prensa.push({
    slug: unico(slugify(`${m.outlet} ${m.title}`)),
    medio: m.outlet === 'MDPok' ? 'MDP OK' : m.outlet,
    titulo: m.title,
    fecha: fecha(m.date),
    url: m.href,
    tema: /palos|gastron|restaurant|temporada/i.test(m.title) ? 'Gastronomía' : 'IA y Derecho',
    tipo: 'Nota',
  });
}

// ---------------------------------------------------------------- menciones académicas verificables
const dos = origen.dossier;
const menciones = [
  {
    slug: 'dossier-legislativo-335-biblioteca-del-congreso',
    titulo: `${dos.h2}: «${dos.title}»`,
    institucion: 'Biblioteca del Congreso de la Nación',
    fecha: '2026-04',
    descripcion: 'La selección bibliográfica incluye en su sección Doctrina el artículo «La salud como prioridad y el control médico como deber: límites a la ignorancia estratégica en el régimen de licencias», publicado en SAIJ el 26 de febrero de 2026 (DACF260020).',
    referencia: 'Página 32',
    url: dos.href,
  },
  {
    slug: 'anuario-2024-facultad-de-ciencias-juridicas-universidad-kennedy',
    titulo: 'Anuario 2024 de la Facultad de Ciencias Jurídicas',
    institucion: 'Universidad Argentina John F. Kennedy',
    fecha: '2024',
    descripcion: 'Publica la ponencia «Inteligencia Artificial y Derecho: Innovación y Retos Éticos en la Legislación Tecnológica», presentada en el II Congreso Estudiantil de Práctica Profesional y Actualidad Jurídica, que fue distinguida (la distinción se reseñó en prensa en julio de 2025).',
    referencia: null,
    url: origen.doctrina.find((d) => d.kind === 'Congreso académico').href.replace(/[?&]utm_source=chatgpt\.com/, ''),
  },
];

const salida = (n, datos) => writeFileSync(join(raiz, 'content', n), JSON.stringify(datos, null, 2) + '\n');
salida('publicaciones.json', publicaciones);
salida('prensa.json', prensa);
salida('menciones.json', menciones);
console.log(`publicaciones: ${publicaciones.length} (opinión: ${publicaciones.filter((p) => p.tipo === 'opinion').length}) · prensa: ${prensa.length} · menciones: ${menciones.length}`);
