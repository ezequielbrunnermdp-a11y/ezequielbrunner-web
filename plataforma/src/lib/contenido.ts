// Contenido fijo del sitio (carpeta content/), validado al compilar.
import { z } from 'zod';
import perfilJson from '@contenido/perfil.json';
import publicacionesJson from '@contenido/publicaciones.json';
import trayectoriaJson from '@contenido/trayectoria.json';
import formacionJson from '@contenido/formacion.json';
import proyectosJson from '@contenido/proyectos.json';
import establecimientosJson from '@contenido/establecimientos.json';
import { claveFecha } from './fechas';
import { TIPOS, type Publicacion as TipoPub } from './tipos';

export { NOMBRE_TIPO, NOMBRE_FILTRO, TIPOS } from './tipos';

const url = z.string().regex(/^https?:\/\/\S+$/, 'enlace inválido');
const fecha = z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, 'fecha AAAA, AAAA-MM o AAAA-MM-DD');

const Perfil = z.object({
  nombre: z.string(),
  nombreCompleto: z.string(),
  ubicacion: z.string(),
  descripcion: z.string(),
  bajada: z.string(),
  declaracion: z.string(),
  facetas: z.array(z.object({ titulo: z.string(), texto: z.string(), enlace: z.object({ texto: z.string(), href: z.string() }).nullable() })).length(4),
  rol: z.string(),
  estudios: z.string(),
  aclaracion: z.string(),
  temas: z.array(z.string()),
  enlaces: z.object({ email: z.string().email(), linkedin: url, aboutme: url }),
});

const Publicacion = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  tipo: z.enum(TIPOS),
  titulo: z.string().min(3),
  medio: z.string(),
  pais: z.string(),
  fecha: fecha.nullable(),
  url,
  nota: z.string().nullable(),
  idioma: z.enum(['es', 'en']),
  ambito: z.enum(['derecho', 'gastronomia']),
});
export type Publicacion = TipoPub;
// el esquema y el tipo compartido tienen que coincidir
const _coinciden: z.infer<typeof Publicacion> extends TipoPub ? true : never = true;
void _coinciden;

const Foto = z.object({ nombre: z.enum(['retrato', 'equipo', 'operacion', 'condor']), alt: z.string() });
export type Foto = z.infer<typeof Foto>;

const Hito = z.object({ id: z.string(), cuando: z.string(), titulo: z.string(), texto: z.string(), foto: Foto.optional() });
export type Hito = z.infer<typeof Hito>;

const Formacion = z.object({ titulo: z.string(), detalle: z.string(), cuando: z.string().nullable() });
const Proyecto = z.object({ id: z.string(), nombre: z.string(), ambito: z.string(), estado: z.string(), resumen: z.string() });
export type Proyecto = z.infer<typeof Proyecto>;

const Establecimiento = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  etiqueta: z.string(),
  nombre: z.string(),
  sede: z.string(),
  descripcion: z.string(),
  lugar: z.string(),
});
export type Establecimiento = z.infer<typeof Establecimiento>;

export const perfil = Perfil.parse(perfilJson);
export const trayectoria = z.array(Hito).parse(trayectoriaJson);
export const formacion = z.array(Formacion).parse(formacionJson);
export const proyectos = z.array(Proyecto).parse(proyectosJson);
export const establecimientos = z.array(Establecimiento).length(4).parse(establecimientosJson);

/** Todas las publicaciones, citas y notas de prensa, de la más nueva a la más vieja. */
export const publicaciones: Publicacion[] = z
  .array(Publicacion)
  .parse(publicacionesJson)
  .sort((a, b) => claveFecha(b.fecha).localeCompare(claveFecha(a.fecha)));

{
  const ids = new Set<string>();
  for (const p of publicaciones) {
    if (ids.has(p.id)) throw new Error(`Publicación repetida: ${p.id}`);
    ids.add(p.id);
  }
}

/** Lo que va en «Derecho, IA y publicaciones»: todo lo del ámbito jurídico. */
export const obrasDerecho = publicaciones.filter((p) => p.ambito === 'derecho');
/** Notas de prensa sobre la gestión gastronómica (se muestran en Experiencia). */
export const prensaGastronomia = publicaciones.filter((p) => p.ambito === 'gastronomia');
/** Trabajos propios (sin prensa ni citas de terceros). */
export const trabajosPropios = obrasDerecho.filter((p) => p.tipo !== 'prensa' && p.tipo !== 'cita');

export function establecimientoPorId(id: string): Establecimiento | undefined {
  return establecimientos.find((e) => e.id === id);
}
