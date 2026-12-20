// Enlaces de postulación por correo: abren el programa de correo de quien se postula con el asunto armado.
// El sitio no recibe ni guarda datos personales.
import { CORREO_RRHH } from './config';

export function asuntoPostulacion(establecimiento: string, puesto?: string | null): string {
  return puesto ? `Postulación · ${puesto} · ${establecimiento}` : `CV para futuras búsquedas · ${establecimiento}`;
}

export function enlacePostulacion(establecimiento: string, puesto?: string | null): string {
  const cuerpo = [
    'Hola:',
    '',
    puesto
      ? `Quiero postularme para el puesto de ${puesto} en ${establecimiento}.`
      : `Quiero dejar mi CV para futuras búsquedas en ${establecimiento}.`,
    '',
    'Nombre y apellido:',
    'Teléfono:',
    'Disponibilidad horaria:',
    '',
    'Adjunto mi CV.',
  ].join('\r\n');
  return `mailto:${CORREO_RRHH}?subject=${encodeURIComponent(asuntoPostulacion(establecimiento, puesto))}&body=${encodeURIComponent(cuerpo)}`;
}
