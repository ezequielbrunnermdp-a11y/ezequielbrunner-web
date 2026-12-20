'use server';
// Acciones del panel. Cada una verifica la sesión en el servidor (exigirAdmin) y además la
// base aplica sus políticas RLS: una cuenta sin permiso no puede escribir aunque llame directo.
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import fuentesJson from '../../../content/fuentes.json';
import { coleccion, filaDesdeFormulario } from '@/lib/admin/colecciones';
import { desdeLocalArgentina } from '@/lib/admin/fechas';
import { redactarBorrador } from '@/lib/admin/redaccion';
import { exigirAdmin } from '@/lib/admin/sesion';
import type { Resultado } from '@/lib/admin/tipos';
import { SITIO_URL, supabaseConfigurado } from '@/lib/config';
import { fechaHoraArgentina, slugify } from '@/lib/formato';
import { videoIncrustado } from '@/lib/novedades';
import { buscarSugerencias } from '@/lib/sugerencias';
import { clienteServidor } from '@/lib/supabase/servidor';
import type { EstadoArticulo, Fuente, Perfil } from '@/lib/tipos';

type Cliente = Awaited<ReturnType<typeof clienteServidor>>;

const leer = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === 'string' ? v.trim() : '';
};
const URL_OK = /^https?:\/\/[^\s]+$/i;
const URL_O_RUTA = /^(https?:\/\/[^\s]+|\/[^\s]*)$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** todas las páginas públicas se regeneran con el próximo pedido */
function refrescarSitio() {
  revalidatePath('/', 'layout');
}

async function origen(): Promise<string> {
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  if (!host) return SITIO_URL;
  const protocolo = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https');
  return `${protocolo}://${host}`;
}

async function slugLibre(db: Cliente, tabla: string, columna: string, base: string, ignorar?: { columna: string; valor: string }) {
  const raiz = base || 'sin-titulo';
  const { data } = await db.from(tabla).select(ignorar ? `${columna},${ignorar.columna}` : columna).like(columna, `${raiz}%`).limit(200);
  const usados = new Set(
    ((data ?? []) as unknown as Record<string, string>[]).filter((f) => !ignorar || f[ignorar.columna] !== ignorar.valor).map((f) => f[columna]),
  );
  if (!usados.has(raiz)) return raiz;
  for (let i = 2; ; i++) if (!usados.has(`${raiz}-${i}`)) return `${raiz}-${i}`;
}

// ============================================================================ acceso

export async function entrarConClave(_: Resultado, fd: FormData): Promise<Resultado> {
  if (!supabaseConfigurado()) return { ok: false, mensaje: 'El panel todavía no está conectado a la base de datos.' };
  const email = leer(fd, 'email').toLowerCase();
  const clave = String(fd.get('clave') ?? '');
  if (!EMAIL.test(email) || !clave) return { ok: false, mensaje: 'Completá el correo y la contraseña.' };
  const db = await clienteServidor();
  const { error } = await db.auth.signInWithPassword({ email, password: clave });
  if (error) return { ok: false, mensaje: 'Correo o contraseña incorrectos.' };
  const { data: esAdmin } = await db.rpc('es_admin');
  if (esAdmin !== true) {
    await db.auth.signOut();
    return { ok: false, mensaje: 'Esta cuenta no tiene permiso para usar el panel.' };
  }
  const siguiente = leer(fd, 'siguiente');
  redirect(/^\/admin(\/[\w\-/]*)?$/.test(siguiente) ? siguiente : '/admin');
}

export async function enviarEnlace(_: Resultado, fd: FormData): Promise<Resultado> {
  if (!supabaseConfigurado()) return { ok: false, mensaje: 'El panel todavía no está conectado a la base de datos.' };
  const email = leer(fd, 'email').toLowerCase();
  if (!EMAIL.test(email)) return { ok: false, mensaje: 'Escribí un correo válido.' };
  const db = await clienteServidor();
  const { error } = await db.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: `${await origen()}/auth/confirmar?siguiente=/admin` },
  });
  if (error && error.status === 429) return { ok: false, mensaje: 'Pediste demasiados enlaces seguidos. Esperá unos minutos.' };
  // la respuesta es la misma exista o no la cuenta: no se revela quién tiene acceso
  return { ok: true, mensaje: 'Si ese correo tiene acceso, en unos minutos te llega un enlace para entrar. Abrilo en este mismo dispositivo.' };
}

export async function recuperarClave(_: Resultado, fd: FormData): Promise<Resultado> {
  if (!supabaseConfigurado()) return { ok: false, mensaje: 'El panel todavía no está conectado a la base de datos.' };
  const email = leer(fd, 'email').toLowerCase();
  if (!EMAIL.test(email)) return { ok: false, mensaje: 'Escribí tu correo para recibir el enlace.' };
  const db = await clienteServidor();
  await db.auth.resetPasswordForEmail(email, { redirectTo: `${await origen()}/auth/confirmar?siguiente=/admin/cuenta` });
  return { ok: true, mensaje: 'Si ese correo tiene acceso, te llega un enlace para elegir una contraseña nueva.' };
}

export async function salir() {
  if (supabaseConfigurado()) {
    const db = await clienteServidor();
    await db.auth.signOut();
  }
  redirect('/admin/entrar');
}

export async function cambiarClave(_: Resultado, fd: FormData): Promise<Resultado> {
  const { db } = await exigirAdmin();
  const nueva = String(fd.get('nueva') ?? '');
  const repetir = String(fd.get('repetir') ?? '');
  if (nueva.length < 12) return { ok: false, mensaje: 'Usá al menos 12 caracteres.', errores: { nueva: 'Mínimo 12 caracteres.' } };
  if (nueva !== repetir) return { ok: false, mensaje: 'Las dos contraseñas no coinciden.', errores: { repetir: 'No coincide.' } };
  const { error } = await db.auth.updateUser({ password: nueva });
  if (error) return { ok: false, mensaje: 'No se pudo cambiar la contraseña. Si el enlace venció, pedí otro.' };
  return { ok: true, mensaje: 'Contraseña actualizada.', limpiar: true };
}

// ============================================================================ Novedades IA

export async function guardarArticulo(_: Resultado, fd: FormData): Promise<Resultado> {
  const { db } = await exigirAdmin();
  const errores: Record<string, string> = {};
  const id = leer(fd, 'id');
  const titulo = leer(fd, 'titulo').replace(/\s*\n\s*/g, ' ');
  const tipo = leer(fd, 'tipo');
  const estado = leer(fd, 'estado') as EstadoArticulo;
  const cuerpo = String(fd.get('cuerpo') ?? '').replace(/\r\n/g, '\n');
  const bajada = leer(fd, 'bajada');
  const categoria = leer(fd, 'categoria');
  const portada = leer(fd, 'portada');
  const video = leer(fd, 'video');
  const fuente = leer(fd, 'fuente');
  const fuenteUrl = leer(fd, 'fuente_url');
  const medio = leer(fd, 'medio');
  const urlExterna = leer(fd, 'url_externa');
  const sinFecha = fd.get('sin_fecha') === 'on';
  const fecha = desdeLocalArgentina(leer(fd, 'fecha'));

  if (titulo.length < 3) errores.titulo = 'Escribí un título.';
  if (titulo.length > 240) errores.titulo = 'Máximo 240 caracteres.';
  if (bajada.length > 600) errores.bajada = 'Máximo 600 caracteres.';
  if (!['noticia', 'analisis', 'opinion'].includes(tipo)) errores.tipo = 'Elegí un tipo.';
  if (!['borrador', 'programado', 'publicado'].includes(estado)) errores.estado = 'Elegí un estado.';
  if (portada && !URL_O_RUTA.test(portada)) errores.portada = 'La portada tiene que ser una dirección https:// o una imagen subida.';
  if (video && !videoIncrustado(video)) errores.video = 'Pegá un enlace de YouTube o de Vimeo.';
  if (fuenteUrl && !URL_OK.test(fuenteUrl)) errores.fuente_url = 'Tiene que empezar con https://';
  if (urlExterna && !URL_OK.test(urlExterna)) errores.url_externa = 'Tiene que empezar con https://';
  if (leer(fd, 'fecha') && !fecha) errores.fecha = 'Fecha no válida.';

  if (estado !== 'borrador') {
    if (!cuerpo.trim() && !urlExterna) errores.cuerpo = 'Para publicar hace falta el texto o, si se publicó en otro medio, el enlace al original.';
    if (tipo === 'noticia' && !fuenteUrl) errores.fuente_url = 'Una noticia necesita el enlace a la fuente original.';
    if (tipo === 'noticia' && !fuente) errores.fuente = 'Escribí el nombre de la fuente.';
  }
  const ahora = Date.now();
  let publicadoEn: string | null = fecha;
  if (estado === 'programado') {
    if (!fecha) errores.fecha = 'Elegí el día y la hora de publicación.';
    else if (new Date(fecha).getTime() <= ahora + 60_000) errores.fecha = 'La fecha programada ya pasó: elegí una futura o marcá «Publicada».';
  }
  if (estado === 'publicado') {
    if (sinFecha) publicadoEn = null;
    else if (!fecha) publicadoEn = new Date(ahora).toISOString();
    else if (new Date(fecha).getTime() > ahora + 60_000) errores.fecha = 'Para una fecha futura elegí «Programada».';
  }

  let categoriaFinal: string | null = categoria || null;
  if (categoriaFinal) {
    const { data } = await db.from('categorias').select('slug').eq('slug', categoriaFinal).maybeSingle();
    if (!data) categoriaFinal = null;
  }

  if (Object.keys(errores).length) return { ok: false, mensaje: 'Revisá los campos marcados.', errores };

  const slug = await slugLibre(db, 'articulos', 'slug', slugify(leer(fd, 'slug') || titulo, 12), id ? { columna: 'id', valor: id } : undefined);
  const destacado = fd.get('destacado') === 'on';
  const fila = {
    slug,
    tipo,
    formato: leer(fd, 'formato') || null,
    titulo,
    bajada,
    cuerpo,
    categoria: categoriaFinal,
    etiquetas: leer(fd, 'etiquetas').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 12),
    portada: portada || null,
    portada_alt: leer(fd, 'portada_alt') || null,
    portada_credito: leer(fd, 'portada_credito') || null,
    video: video || null,
    fuente: fuente || null,
    fuente_url: fuenteUrl || null,
    medio: medio || null,
    url_externa: urlExterna || null,
    asistida_ia: fd.get('asistida_ia') === 'on',
    destacado,
    estado,
    publicado_en: publicadoEn,
  };

  let guardadoId = id;
  if (id) {
    const { error } = await db.from('articulos').update(fila).eq('id', id);
    if (error) return { ok: false, mensaje: `No se pudo guardar: ${error.message}` };
  } else {
    const { data, error } = await db.from('articulos').insert(fila).select('id').single();
    if (error || !data) return { ok: false, mensaje: `No se pudo crear la nota: ${error?.message ?? 'sin respuesta'}` };
    guardadoId = String(data.id);
  }
  // una sola nota principal
  if (destacado) await db.from('articulos').update({ destacado: false }).neq('id', guardadoId).eq('destacado', true);

  refrescarSitio();
  if (leer(fd, 'despues') === 'vista-previa') redirect(`/admin/vista-previa/${guardadoId}`);
  if (!id) redirect(`/admin/novedades/${guardadoId}?ok=creada`);
  const mensaje =
    estado === 'publicado'
      ? 'Guardada. La nota está publicada; el sitio se actualiza en segundos.'
      : estado === 'programado'
        ? `Programada para el ${fechaHoraArgentina(publicadoEn!)}.`
        : 'Borrador guardado. No se ve en el sitio.';
  return { ok: true, mensaje };
}

export async function eliminarArticulo(fd: FormData) {
  const { db } = await exigirAdmin();
  const id = leer(fd, 'id');
  if (id) await db.from('articulos').delete().eq('id', id);
  refrescarSitio();
  redirect('/admin/novedades?ok=eliminada');
}

// ============================================================================ colecciones simples

export async function guardarFila(_: Resultado, fd: FormData): Promise<Resultado> {
  const { db } = await exigirAdmin();
  const c = coleccion(leer(fd, '_coleccion'));
  if (!c) return { ok: false, mensaje: 'Sección desconocida.' };
  const { fila, errores } = filaDesdeFormulario(c, fd);
  if (Object.keys(errores).length) return { ok: false, mensaje: 'Revisá los campos marcados.', errores };
  const original = leer(fd, '_clave');
  if (original) {
    const { error } = await db.from(c.tabla).update(fila).eq(c.clave, original);
    if (error) return { ok: false, mensaje: `No se pudo guardar: ${error.message}` };
    refrescarSitio();
    return { ok: true, mensaje: 'Cambios guardados.' };
  }
  const clave = await slugLibre(db, c.tabla, c.clave, slugify(String(fila[c.desde] ?? ''), 10));
  const { error } = await db.from(c.tabla).insert({ ...fila, [c.clave]: clave });
  if (error) return { ok: false, mensaje: `No se pudo agregar: ${error.message}` };
  refrescarSitio();
  return { ok: true, mensaje: `Listo: se agregó «${c.titulo(fila)}».`, limpiar: true };
}

export async function eliminarFila(fd: FormData) {
  const { db } = await exigirAdmin();
  const c = coleccion(leer(fd, '_coleccion'));
  const clave = leer(fd, '_clave');
  if (c && clave) await db.from(c.tabla).delete().eq(c.clave, clave);
  refrescarSitio();
}

// ============================================================================ biografía

export async function guardarPerfil(_: Resultado, fd: FormData): Promise<Resultado> {
  const { db } = await exigirAdmin();
  const errores: Record<string, string> = {};
  const obligatorios = ['nombre', 'nombreCompleto', 'rol', 'frase', 'descripcionCorta', 'estudios', 'ubicacion'] as const;
  for (const k of obligatorios) if (!leer(fd, k)) errores[k] = 'Este campo es obligatorio.';
  const email = leer(fd, 'email');
  if (email && !EMAIL.test(email)) errores.email = 'Correo no válido.';
  for (const k of ['linkedin', 'aboutme', 'instagram'] as const) {
    const v = leer(fd, k);
    if (v && !URL_OK.test(v)) errores[k] = 'Tiene que empezar con https://';
  }
  const retrato = leer(fd, 'retrato');
  if (retrato && !URL_O_RUTA.test(retrato)) errores.retrato = 'Subí una imagen o pegá una dirección https://';
  const datos = leer(fd, 'datos')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const i = l.indexOf(':');
      return i > 0 ? { k: l.slice(0, i).trim(), v: l.slice(i + 1).trim() } : null;
    });
  if (datos.some((d) => !d)) errores.datos = 'Cada línea tiene que tener la forma «Clave: valor».';
  if (Object.keys(errores).length) return { ok: false, mensaje: 'Revisá los campos marcados.', errores };

  const perfil: Partial<Perfil> = {
    nombre: leer(fd, 'nombre'),
    nombreCompleto: leer(fd, 'nombreCompleto'),
    rol: leer(fd, 'rol'),
    frase: leer(fd, 'frase'),
    descripcionCorta: leer(fd, 'descripcionCorta'),
    estudios: leer(fd, 'estudios'),
    ubicacion: leer(fd, 'ubicacion'),
    coordenadas: leer(fd, 'coordenadas'),
    areas: leer(fd, 'areas').split('\n').map((s) => s.trim()).filter(Boolean),
    bio: String(fd.get('bio') ?? '').replace(/\r\n/g, '\n').split(/\n\s*\n/).map((s) => s.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean),
    datos: datos as { k: string; v: string }[],
    aclaracion: leer(fd, 'aclaracion'),
    enlaces: { email, linkedin: leer(fd, 'linkedin'), aboutme: leer(fd, 'aboutme'), instagram: leer(fd, 'instagram') || null },
  };
  if (retrato) perfil.fotos = { retrato, retratoChico: retrato };

  const { data: actual } = await db.from('perfil').select('datos').eq('id', 1).maybeSingle();
  const datosFinales = { ...((actual?.datos as object | null) ?? {}), ...perfil };
  const { error } = await db.from('perfil').upsert({ id: 1, datos: datosFinales });
  if (error) return { ok: false, mensaje: `No se pudo guardar: ${error.message}` };
  refrescarSitio();
  return { ok: true, mensaje: 'Biografía actualizada.' };
}

// ============================================================================ sugerencias

export async function buscarAhora(_: Resultado, __: FormData): Promise<Resultado> {
  const { db } = await exigirAdmin();
  const { data: filas } = await db.from('fuentes').select('nombre,url,activa').eq('activa', true);
  const fuentes = filas && filas.length ? (filas as Pick<Fuente, 'nombre' | 'url' | 'activa'>[]) : (fuentesJson as Fuente[]);
  const { sugerencias, fallidas } = await buscarSugerencias(fuentes);
  let nuevas = 0;
  if (sugerencias.length) {
    const { data, error } = await db
      .from('sugerencias')
      .upsert(
        sugerencias.map((s) => ({ fuente: s.fuente, titulo: s.titulo, url: s.url, extracto: s.extracto, publicada_en: s.publicadaEn })),
        { onConflict: 'url', ignoreDuplicates: true },
      )
      .select('id');
    if (error) return { ok: false, mensaje: `No se pudieron guardar las sugerencias: ${error.message}` };
    nuevas = data?.length ?? 0;
  }
  revalidatePath('/admin/sugerencias');
  const aviso = fallidas.length ? ` No respondieron: ${fallidas.join(', ')}.` : '';
  return { ok: true, mensaje: `${nuevas === 1 ? 'Una sugerencia nueva' : `${nuevas} sugerencias nuevas`}.${aviso}` };
}

export async function descartarSugerencia(fd: FormData) {
  const { db } = await exigirAdmin();
  const id = leer(fd, 'id');
  if (id) await db.from('sugerencias').update({ estado: 'descartada' }).eq('id', id);
  revalidatePath('/admin/sugerencias');
}

async function leerSugerencia(db: Cliente, id: string) {
  const { data } = await db.from('sugerencias').select('id,fuente,titulo,url,extracto').eq('id', id).maybeSingle();
  return data as { id: string; fuente: string; titulo: string; url: string; extracto: string | null } | null;
}

export async function escribirDesdeSugerencia(fd: FormData) {
  const { db } = await exigirAdmin();
  const s = await leerSugerencia(db, leer(fd, 'id'));
  if (!s) redirect('/admin/sugerencias');
  const slug = await slugLibre(db, 'articulos', 'slug', slugify(s.titulo, 12));
  const { data, error } = await db
    .from('articulos')
    .insert({ slug, tipo: 'noticia', titulo: s.titulo, bajada: '', cuerpo: '', fuente: s.fuente, fuente_url: s.url, estado: 'borrador' })
    .select('id')
    .single();
  if (error || !data) redirect(`/admin/sugerencias?error=${encodeURIComponent('No se pudo crear el borrador.')}`);
  await db.from('sugerencias').update({ estado: 'usada' }).eq('id', s.id);
  redirect(`/admin/novedades/${data.id}?ok=desde-sugerencia`);
}

export async function redactarConIA(fd: FormData) {
  const { db } = await exigirAdmin();
  const s = await leerSugerencia(db, leer(fd, 'id'));
  if (!s) redirect('/admin/sugerencias');
  const r = await redactarBorrador(s);
  if (!r.ok) redirect(`/admin/sugerencias?error=${encodeURIComponent(r.motivo)}`);
  const slug = await slugLibre(db, 'articulos', 'slug', slugify(r.borrador.titulo, 12));
  const { data, error } = await db
    .from('articulos')
    .insert({
      slug,
      tipo: 'noticia',
      titulo: r.borrador.titulo.slice(0, 240),
      bajada: r.borrador.bajada.slice(0, 600),
      cuerpo: r.borrador.cuerpo,
      etiquetas: r.borrador.etiquetas.slice(0, 6),
      fuente: s.fuente,
      fuente_url: s.url,
      asistida_ia: true,
      estado: 'borrador',
    })
    .select('id')
    .single();
  if (error || !data) redirect(`/admin/sugerencias?error=${encodeURIComponent('No se pudo guardar el borrador.')}`);
  await db.from('sugerencias').update({ estado: 'usada' }).eq('id', s.id);
  redirect(`/admin/novedades/${data.id}?ok=ia`);
}
