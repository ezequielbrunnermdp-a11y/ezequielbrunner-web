// Fechas del panel. Los campos «fecha y hora» del navegador no traen zona horaria: se
// interpretan siempre en hora de Argentina (UTC−3, sin horario de verano).

const DESFASE = '-03:00';

/** '2026-12-19T09:30' (hora argentina) → ISO con zona. Vacío → null. */
export function desdeLocalArgentina(local: string | null | undefined): string | null {
  const v = (local ?? '').trim();
  if (!v) return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(v)) return null;
  const fecha = new Date(`${v.length === 16 ? `${v}:00` : v}${DESFASE}`);
  return Number.isNaN(fecha.getTime()) ? null : fecha.toISOString();
}

/** ISO → '2026-12-19T09:30' en hora argentina, para el valor inicial del campo. */
export function aLocalArgentina(iso: string | null | undefined): string {
  if (!iso) return '';
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return '';
  const local = new Date(fecha.getTime() - 3 * 3600 * 1000);
  return local.toISOString().slice(0, 16);
}
