// Actualidad IA y Vacantes: se cargan desde una planilla de Google, sin tocar código (ver docs/PLANILLA.md).
// Sin planilla configurada se usan content/actualidad.json y content/vacantes.json.
import { z } from 'zod';
import actualidadSemilla from '@contenido/actualidad.json';
import vacantesSemilla from '@contenido/vacantes.json';
import { PLANILLA, REVALIDAR } from './config';
import { comoObjetos, leerCsv, normalizar } from './csv';
import { claveFecha, leerFecha } from './fechas';
import { establecimientos } from './contenido';

export type Noticia = {
  id: string;
  fecha: string;
  titulo: string;
  medio: string;
  url: string;
  imagen: string | null;
  tema: string | null;
};

export type Vacante = {
  id: string;
  establecimiento: string;
  puesto: string;
  descripcion: string | null;
  jornada: string | null;
  fecha: string | null;
};

type Fila = Record<string, string>;

/** Primer valor no vacío entre varias columnas posibles (nombres ya normalizados). */
function campo(fila: Fila, ...nombres: string[]): string {
  for (const n of nombres) {
    const v = fila[n];
    if (v && v.trim()) return v.trim();
  }
  return '';
}

/** Solo enlaces web completos; los http se pasan a https. */
export function limpiarEnlace(valor: string): string | null {
  const s = valor.trim();
  if (!/^https?:\/\/[^\s]+\.[^\s]+$/i.test(s)) return null;
  try {
    const u = new URL(s);
    if (u.protocol === 'http:') u.protocol = 'https:';
    return u.toString();
  } catch {
    return null;
  }
}

function dominio(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/** Identificador corto y estable a partir de un texto (para claves y anclas). */
export function huella(texto: string): string {
  let h = 5381;
  for (let i = 0; i < texto.length; i++) h = ((h << 5) + h + texto.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function slug(texto: string): string {
  return normalizar(texto).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
}

const NEGATIVOS = new Set(['no', 'n', 'false', 'falso', '0', 'oculta', 'oculto', 'ocultar', 'borrador']);

export function filaANoticia(fila: Fila): Noticia | null {
  const titulo = campo(fila, 'titulo', 'titular');
  const url = limpiarEnlace(campo(fila, 'enlace', 'url', 'link', 'fuente original', 'enlace a la fuente'));
  const fecha = leerFecha(campo(fila, 'fecha'));
  if (!titulo || !url || !fecha) return null;
  if (NEGATIVOS.has(normalizar(campo(fila, 'publicar', 'publicada', 'visible')))) return null;
  return {
    id: `n-${huella(url)}`,
    fecha,
    titulo,
    medio: campo(fila, 'medio', 'fuente') || dominio(url),
    url,
    imagen: limpiarEnlace(campo(fila, 'imagen', 'foto', 'imagen opcional')),
    tema: campo(fila, 'tema', 'categoria') || null,
  };
}

/** Reconoce el establecimiento aunque esté escrito distinto («casino», «El Condor», «Bendu»…). */
export function identificarEstablecimiento(texto: string): string | null {
  const t = normalizar(texto);
  if (!t) return null;
  const exacto = establecimientos.find((e) => normalizar(e.etiqueta) === t || e.id === t);
  if (exacto) return exacto.id;
  if (t.includes('bendu')) return 'bendu-arena';
  if (t.includes('condor')) return 'el-condor';
  if (t.includes('casino')) return 'puerto-de-palos-casino';
  if (t.includes('puerto')) return 'puerto-de-palos-puerto';
  return null;
}

const INACTIVA = /^(pausad|cerrad|inactiv|desactivad|finalizad|cubiert|suspendid|no$)/;

export function filaAVacante(fila: Fila): Vacante | null {
  const puesto = campo(fila, 'puesto', 'cargo');
  const establecimiento = identificarEstablecimiento(campo(fila, 'establecimiento', 'local', 'lugar'));
  if (!puesto || !establecimiento) return null;
  if (INACTIVA.test(normalizar(campo(fila, 'estado')))) return null;
  const fecha = leerFecha(campo(fila, 'fecha', 'publicada', 'fecha de publicacion'));
  return {
    id: `vacante-${slug(establecimiento)}-${slug(puesto)}-${huella(`${establecimiento}|${puesto}|${fecha ?? ''}`)}`,
    establecimiento,
    puesto,
    descripcion: campo(fila, 'descripcion', 'detalle', 'requisitos') || null,
    jornada: campo(fila, 'jornada', 'horario', 'modalidad') || null,
    fecha,
  };
}

export function ordenarNoticias(noticias: Noticia[]): Noticia[] {
  const vistos = new Set<string>();
  return noticias
    .filter((n) => (vistos.has(n.url) ? false : (vistos.add(n.url), true)))
    .map((n, i) => ({ n, i }))
    .sort((a, b) => b.n.fecha.localeCompare(a.n.fecha) || a.i - b.i)
    .map(({ n }) => n);
}

export function ordenarVacantes(vacantes: Vacante[]): Vacante[] {
  const orden = establecimientos.map((e) => e.id);
  return [...vacantes].sort(
    (a, b) => orden.indexOf(a.establecimiento) - orden.indexOf(b.establecimiento) || claveFecha(b.fecha).localeCompare(claveFecha(a.fecha)),
  );
}

async function leerPestania(gid: string, nombre: string): Promise<Fila[]> {
  const base = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(PLANILLA.id)}`;
  const url = gid
    ? `${base}/export?format=csv&gid=${encodeURIComponent(gid)}`
    : `${base}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(nombre)}`;
  const r = await fetch(url, { next: { revalidate: REVALIDAR, tags: ['planilla'] }, signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error(`respuesta ${r.status}`);
  if ((r.headers.get('content-type') || '').includes('text/html')) {
    throw new Error('la planilla no está compartida como «Cualquier persona con el enlace: lector»');
  }
  return comoObjetos(leerCsv(await r.text()));
}

/**
 * Con la planilla configurada, ella manda. Si falla al compilar, se usan los datos de respaldo;
 * si falla en funcionamiento, se lanza el error y Next conserva la última versión buena de la página.
 */
async function desdePlanilla<T>(nombre: string, leer: () => Promise<T[]>, respaldo: () => T[]): Promise<T[]> {
  if (!PLANILLA.id) return respaldo();
  try {
    return await leer();
  } catch (e) {
    const mensaje = `[planilla] No se pudo leer «${nombre}»: ${e instanceof Error ? e.message : String(e)}`;
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      console.warn(`${mensaje}. Se usan los datos de content/.`);
      return respaldo();
    }
    throw new Error(mensaje);
  }
}

const NoticiaSemilla = z.object({
  fecha: z.string(),
  titulo: z.string(),
  medio: z.string(),
  url: z.string(),
  imagen: z.string().nullable(),
  tema: z.string().nullable(),
});
const VacanteSemilla = z.object({
  establecimiento: z.string(),
  puesto: z.string(),
  descripcion: z.string().nullable().optional(),
  jornada: z.string().nullable().optional(),
  estado: z.string().optional(),
  fecha: z.string().nullable().optional(),
});

function noticiasSemilla(): Noticia[] {
  return z
    .array(NoticiaSemilla)
    .parse(actualidadSemilla)
    .map((n) => filaANoticia({ fecha: n.fecha, titulo: n.titulo, medio: n.medio, enlace: n.url, imagen: n.imagen ?? '', tema: n.tema ?? '' }))
    .filter((n): n is Noticia => n !== null);
}

function vacantesSemilla_(): Vacante[] {
  return z
    .array(VacanteSemilla)
    .parse(vacantesSemilla)
    .map((v) =>
      filaAVacante({
        establecimiento: v.establecimiento,
        puesto: v.puesto,
        descripcion: v.descripcion ?? '',
        jornada: v.jornada ?? '',
        estado: v.estado ?? '',
        fecha: v.fecha ?? '',
      }),
    )
    .filter((v): v is Vacante => v !== null);
}

export async function obtenerActualidad(): Promise<Noticia[]> {
  const lista = await desdePlanilla(
    'Actualidad',
    async () => (await leerPestania(PLANILLA.gidActualidad, 'Actualidad')).map(filaANoticia).filter((n): n is Noticia => n !== null),
    noticiasSemilla,
  );
  return ordenarNoticias(lista).slice(0, 150);
}

export async function obtenerVacantes(): Promise<Vacante[]> {
  const lista = await desdePlanilla(
    'Vacantes',
    async () => (await leerPestania(PLANILLA.gidVacantes, 'Vacantes')).map(filaAVacante).filter((v): v is Vacante => v !== null),
    vacantesSemilla_,
  );
  return ordenarVacantes(lista);
}
