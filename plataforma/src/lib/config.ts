// Configuración general del sitio.

export const SITIO_URL = (process.env.NEXT_PUBLIC_SITIO_URL || 'https://ezequielbrunner.com').replace(/\/+$/, '');

/** Cada cuánto (segundos) se vuelven a leer Actualidad y Vacantes desde la planilla. */
export const REVALIDAR = 300;

/** Casilla de recursos humanos que recibe las postulaciones. */
export const CORREO_RRHH = 'rrhhmdpgastronomia@gmail.com';

/**
 * Planilla de Google con las pestañas «Actualidad» y «Vacantes» (ver docs/PLANILLA.md).
 * Sin PLANILLA_ID el sitio usa los datos de content/actualidad.json y content/vacantes.json.
 */
export const PLANILLA = {
  id: (process.env.PLANILLA_ID || '').trim(),
  gidActualidad: (process.env.PLANILLA_GID_ACTUALIDAD || '').trim(),
  gidVacantes: (process.env.PLANILLA_GID_VACANTES || '').trim(),
};
