// Fechas y textos en castellano rioplatense.

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/** '2026-02-26' → '26 de febrero de 2026'; '2026-04' → 'abril de 2026'; '2024' → '2024'. */
export function fechaLarga(f: string | null | undefined): string {
  if (!f) return '';
  const [a, m, d] = f.slice(0, 10).split('-');
  if (!m) return a;
  if (!d) return `${MESES[Number(m) - 1]} de ${a}`;
  return `${Number(d)} de ${MESES[Number(m) - 1]} de ${a}`;
}

/** '2026-02-26' → '26 feb 2026'. */
export function fechaCorta(f: string | null | undefined): string {
  if (!f) return '';
  const [a, m, d] = f.slice(0, 10).split('-');
  if (!m) return a;
  if (!d) return `${MESES_CORTOS[Number(m) - 1]} ${a}`;
  return `${Number(d)} ${MESES_CORTOS[Number(m) - 1]} ${a}`;
}

/** Valor ordenable: las fechas incompletas van al final de su año o mes. */
export function claveFecha(f: string | null | undefined): string {
  if (!f) return '0000';
  const [a, m = '99', d = '99'] = f.slice(0, 10).split('-');
  return `${a}-${m}-${d}`;
}

/** 'Sábado 19 de diciembre de 2026', con la fecha local (no UTC). */
export function hoyLargo(fecha = new Date()): string {
  const dia = DIAS[fecha.getDay()];
  return `${dia[0].toUpperCase()}${dia.slice(1)} ${fecha.getDate()} de ${MESES[fecha.getMonth()]} de ${fecha.getFullYear()}`;
}

/** Hace cuánto, para noticias con hora: 'hace 3 h', 'ayer', '12 dic'. */
export function haceCuanto(iso: string, ahora = new Date()): string {
  const t = new Date(iso);
  const min = Math.round((ahora.getTime() - t.getTime()) / 60000);
  if (min < 1) return 'recién';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  if (h < 48) return 'ayer';
  return `${t.getDate()} ${MESES_CORTOS[t.getMonth()]}`;
}

/** Minutos de lectura a 220 palabras por minuto (mínimo 1). */
export function minutosLectura(texto: string): number {
  const palabras = texto.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(palabras / 220));
}

export function escapar(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

export function slugify(texto: string, max = 9): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .split('-')
    .slice(0, max)
    .join('-');
}

export const NOMBRES_TIPO: Record<string, string> = {
  doctrina: 'Doctrina',
  investigacion: 'Investigación',
  ponencia: 'Ponencia',
  opinion: 'Opinión',
};

/** La fecha de hoy en Argentina, aunque el servidor esté en otra zona horaria. */
export function hoyEnArgentina(fecha = new Date()): string {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires', year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(fecha)
      .map((p) => [p.type, p.value]),
  );
  // mediodía UTC de ese día: getDay/getDate no cambian de fecha en ninguna zona horaria razonable
  const local = new Date(`${partes.year}-${partes.month}-${partes.day}T12:00:00Z`);
  const dia = DIAS[local.getUTCDay()];
  return `${dia[0].toUpperCase()}${dia.slice(1)} ${local.getUTCDate()} de ${MESES[local.getUTCMonth()]} de ${local.getUTCFullYear()}`;
}

/** Fecha y hora en Argentina: '19 de diciembre de 2026, 14:05'. */
export function fechaHoraArgentina(iso: string): string {
  return new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', dateStyle: 'long', timeStyle: 'short' }).format(new Date(iso));
}

/** Texto para buscar sin importar mayúsculas ni tildes. */
export function normalizarBusqueda(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}
