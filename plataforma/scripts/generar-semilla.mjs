// Genera supabase/migraciones/0002_contenido_inicial.sql a partir de content/*.json: el mismo
// contenido real y verificado que muestra el sitio sin base de datos. Se puede ejecutar más de una
// vez: no pisa lo que ya se haya editado desde el panel («on conflict do nothing»).
// Uso: npm run semilla
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = (n) => JSON.parse(readFileSync(join(raiz, 'content', `${n}.json`), 'utf8'));

const texto = (v) => (v == null ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const arreglo = (v) => (Array.isArray(v) && v.length ? `array[${v.map(texto).join(', ')}]::text[]` : `'{}'::text[]`);
const logico = (v) => (v ? 'true' : 'false');
const numero = (v) => (Number.isFinite(Number(v)) ? String(Number(v)) : '0');
const json = (v) => `${texto(JSON.stringify(v))}::jsonb`;

function insertar(tabla, columnas, filas, conflicto) {
  if (!filas.length) return '';
  const valores = filas.map((f) => `  (${f.join(', ')})`).join(',\n');
  return `insert into public.${tabla} (${columnas.join(', ')}) values\n${valores}\non conflict (${conflicto}) do nothing;\n\n`;
}

const perfil = leer('perfil');
const categorias = leer('categorias');
const articulos = leer('articulos');
const publicaciones = leer('publicaciones');
const menciones = leer('menciones');
const prensa = leer('prensa');
const trayectoria = leer('trayectoria');
const proyectos = leer('laboratorio');
const fuentes = leer('fuentes');

let sql = `-- Contenido inicial de la plataforma, generado por scripts/generar-semilla.mjs desde content/*.json.
-- Es el contenido real y verificado del sitio. Ejecutar después de 0001_plataforma.sql.
-- No pisa cambios hechos desde el panel: cada fila existente se deja como está.

begin;

`;

sql += insertar('perfil', ['id', 'datos'], [[1, json(perfil)]], 'id');

sql += insertar(
  'categorias',
  ['slug', 'nombre', 'descripcion', 'orden'],
  categorias.map((c) => [texto(c.slug), texto(c.nombre), texto(c.descripcion), numero(c.orden)]),
  'slug',
);

sql += insertar(
  'articulos',
  ['slug', 'tipo', 'formato', 'titulo', 'bajada', 'cuerpo', 'categoria', 'etiquetas', 'portada', 'portada_alt', 'portada_credito', 'video', 'fuente', 'fuente_url', 'medio', 'url_externa', 'asistida_ia', 'destacado', 'estado', 'publicado_en'],
  articulos.map((a) => [
    texto(a.slug), texto(a.tipo), texto(a.formato), texto(a.titulo), texto(a.bajada ?? ''), texto(a.cuerpo ?? ''), texto(a.categoria || null), arreglo(a.etiquetas),
    texto(a.portada), texto(a.portadaAlt), texto(a.portadaCredito), texto(a.video), texto(a.fuente), texto(a.fuenteUrl), texto(a.medio), texto(a.urlExterna),
    logico(a.asistidaIA), logico(a.destacado), texto(a.estado), a.publicadoEn ? `${texto(a.publicadoEn)}::timestamptz` : 'null',
  ]),
  'slug',
);

sql += insertar(
  'publicaciones',
  ['slug', 'tipo', 'subtipo', 'titulo', 'medio', 'fecha', 'resumen', 'url', 'enlace', 'pdf', 'codigo', 'etiquetas', 'idioma', 'distincion'],
  publicaciones.map((p) => [
    texto(p.slug), texto(p.tipo), texto(p.subtipo), texto(p.titulo), texto(p.medio), texto(p.fecha), texto(p.resumen), texto(p.url ?? ''), texto(p.enlace), texto(p.pdf), texto(p.codigo),
    arreglo(p.etiquetas), texto(p.idioma ?? 'es'), texto(p.distincion),
  ]),
  'slug',
);

sql += insertar(
  'menciones',
  ['slug', 'titulo', 'institucion', 'fecha', 'descripcion', 'referencia', 'url'],
  menciones.map((m) => [texto(m.slug), texto(m.titulo), texto(m.institucion), texto(m.fecha), texto(m.descripcion ?? ''), texto(m.referencia), texto(m.url ?? '')]),
  'slug',
);

sql += insertar(
  'prensa',
  ['slug', 'medio', 'titulo', 'fecha', 'url', 'tema', 'tipo'],
  prensa.map((p) => [texto(p.slug), texto(p.medio), texto(p.titulo), texto(p.fecha), texto(p.url), texto(p.tema ?? ''), texto(p.tipo ?? 'Nota')]),
  'slug',
);

sql += insertar(
  'trayectoria',
  ['clave', 'cuando', 'orden', 'ambito', 'titulo', 'texto', 'foto'],
  trayectoria.map((h) => [texto(h.id), texto(h.cuando), numero(h.orden), texto(h.ambito ?? ''), texto(h.titulo), texto(h.texto ?? ''), texto(h.foto)]),
  'clave',
);

sql += insertar(
  'proyectos',
  ['slug', 'nombre', 'tipo', 'estado', 'anio', 'resumen', 'detalle', 'funciones', 'tecnologia', 'orden'],
  proyectos.map((p, i) => [texto(p.slug), texto(p.nombre), texto(p.tipo ?? ''), texto(p.estado ?? ''), texto(p.anio ?? ''), texto(p.resumen ?? ''), texto(p.detalle ?? ''), arreglo(p.funciones), arreglo(p.tecnologia), numero(i * 10)]),
  'slug',
);

sql += insertar(
  'fuentes',
  ['id', 'nombre', 'url', 'seccion', 'temas', 'idioma', 'activa', 'orden'],
  fuentes.map((f, i) => [texto(f.id), texto(f.nombre), texto(f.url), texto(f.seccion ?? 'ia'), arreglo(f.temas), texto(f.idioma ?? 'en'), logico(f.activa !== false), numero(i * 10)]),
  'id',
);

sql += 'commit;\n';

const destino = join(raiz, 'supabase', 'migraciones', '0002_contenido_inicial.sql');
writeFileSync(destino, sql);
console.log(`Listo: ${destino}`);
console.log(`  ${articulos.length} notas · ${publicaciones.length} publicaciones · ${menciones.length} menciones · ${prensa.length} notas de prensa · ${trayectoria.length} hitos · ${proyectos.length} proyectos · ${fuentes.length} fuentes`);
