// Fechas: lectura flexible (planilla en castellano) y formato rioplatense.

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];

const dos = (n: number) => String(n).padStart(2, '0');

function valida(a: number, m: number, d: number): boolean {
  if (a < 1900 || a > 2200 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const f = new Date(Date.UTC(a, m - 1, d));
  return f.getUTCFullYear() === a && f.getUTCMonth() === m - 1 && f.getUTCDate() === d;
}

/**
 * Convierte lo que se escribe en una planilla argentina a «AAAA-MM-DD».
 * Acepta 20/12/2026, 20-12-26, 2026-12-20 (también con hora) y números de serie de Sheets.
 * Devuelve null si no es una fecha.
 */
export function leerFecha(valor: string | null | undefined): string | null {
  const s = String(valor ?? '').trim();
  if (!s) return null;
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s].*)?$/);
  if (m) {
    const [a, mes, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    return valida(a, mes, d) ? `${a}-${dos(mes)}-${dos(d)}` : null;
  }
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})(?:\s.*)?$/);
  if (m) {
    const d = Number(m[1]);
    const mes = Number(m[2]);
    let a = Number(m[3]);
    if (m[3].length === 2) a += 2000;
    return valida(a, mes, d) ? `${a}-${dos(mes)}-${dos(d)}` : null;
  }
  // número de serie de Google Sheets (días desde el 30/12/1899)
  if (/^\d{5}(\.\d+)?$/.test(s)) {
    const f = new Date(Date.UTC(1899, 11, 30) + Math.floor(Number(s)) * 86400000);
    return `${f.getUTCFullYear()}-${dos(f.getUTCMonth() + 1)}-${dos(f.getUTCDate())}`;
  }
  return null;
}

/** '2026-02-26' → '26 de febrero de 2026'; '2026-04' → 'abril de 2026'; '2024' → '2024'. */
export function fechaLarga(f: string | null | undefined): string {
  if (!f) return '';
  const [a, m, d] = f.slice(0, 10).split('-');
  if (!m) return a;
  if (!d) return `${MESES[Number(m) - 1]} de ${a}`;
  return `${Number(d)} de ${MESES[Number(m) - 1]} de ${a}`;
}

/** '2026-02-26' → '26 feb 2026'; '2026-04' → 'abr 2026'; '2024' → '2024'; sin fecha → 's. f.'. */
export function fechaCorta(f: string | null | undefined): string {
  if (!f) return 's. f.';
  const [a, m, d] = f.slice(0, 10).split('-');
  if (!m) return a;
  if (!d) return `${MESES_CORTOS[Number(m) - 1]} ${a}`;
  return `${Number(d)} ${MESES_CORTOS[Number(m) - 1]} ${a}`;
}

/** '2026-12-20' → 'Diciembre de 2026'. */
export function mesAnio(f: string): string {
  const [a, m] = f.split('-');
  const mes = MESES[Number(m) - 1] ?? '';
  return `${mes.charAt(0).toUpperCase()}${mes.slice(1)} de ${a}`;
}

/** Clave ordenable: las fechas incompletas van al final de su año o mes y «sin fecha» al final de todo. */
export function claveFecha(f: string | null | undefined): string {
  if (!f) return '0000';
  const [a, m = '00', d = '00'] = f.slice(0, 10).split('-');
  return `${a}-${m}-${d}`;
}

/** Fecha ISO para datos estructurados ('2026-04' → '2026-04-01'). */
export function fechaIso(f: string | null | undefined): string | undefined {
  if (!f) return undefined;
  if (/^\d{4}$/.test(f)) return `${f}-01-01`;
  if (/^\d{4}-\d{2}$/.test(f)) return `${f}-01`;
  return f.slice(0, 10);
}
