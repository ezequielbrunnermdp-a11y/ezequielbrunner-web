// Citas académicas a partir de los datos de cada publicación. Solo usa datos reales:
// si falta la fecha, la cita dice «s. f.» (sin fecha), como pide APA.
import type { Publicacion } from './tipos';
import { fechaLarga } from './formato';

const AUTOR_APA = 'Brunner, E.';

function fechaAPA(f: string | null): string {
  if (!f) return 's. f.';
  const [a, m, d] = f.split('-');
  if (!m) return a;
  const larga = fechaLarga(f); // '26 de febrero de 2026' o 'abril de 2026'
  const sinAnio = larga.replace(/ de \d{4}$/, '');
  return d ? `${a}, ${sinAnio}` : `${a}, ${sinAnio}`;
}

const MEDIO_COMPLETO: Record<string, string> = {
  SAIJ: 'Sistema Argentino de Información Jurídica (SAIJ)',
  SSRN: 'SSRN',
  'Universidad Kennedy': 'Facultad de Ciencias Jurídicas, Universidad Argentina John F. Kennedy',
};

/** APA 7.ª edición, en texto plano (la cursiva va marcada con asteriscos en la versión enriquecida). */
export function citaAPA(p: Publicacion, enriquecida = false): string {
  const c = (t: string) => (enriquecida ? `<i>${t}</i>` : t);
  const medio = MEDIO_COMPLETO[p.medio] ?? p.medio;
  const fecha = fechaAPA(p.fecha);
  const codigo = p.codigo ? `, ${p.codigo}` : '';
  switch (p.tipo) {
    case 'opinion':
      return `${AUTOR_APA} (${fecha}). ${p.titulo}. ${c(p.medio)}. ${p.url}`;
    case 'investigacion':
      return `${AUTOR_APA} (${fecha}). ${c(p.titulo)} [Documento de trabajo]. ${medio}. ${p.url}`;
    case 'ponencia':
      return `${AUTOR_APA} (${fecha}). ${p.titulo}. En ${c('Anuario 2024')}. ${medio}. ${p.url}`;
    default:
      return `${AUTOR_APA} (${fecha}). ${c(p.titulo)}. ${medio}${codigo}. ${p.url}`;
  }
}

/** Cita breve para el texto: (Brunner, 2026). */
export function citaBreve(p: Publicacion): string {
  return `(Brunner, ${p.fecha ? p.fecha.slice(0, 4) : 's. f.'})`;
}
