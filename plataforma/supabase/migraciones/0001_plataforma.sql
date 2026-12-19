-- =============================================================================
-- Ezequiel Brunner · base de datos de la plataforma (Supabase / PostgreSQL)
--
-- Lectura pública: solo lo publicado (políticas RLS). Escritura: solo las cuentas cuyo
-- correo figura en «administradores». La clave pública (anon) del sitio no puede cambiar nada.
-- Se ejecuta una vez en Supabase → SQL Editor. Es idempotente: se puede volver a correr.
-- =============================================================================


-- ----------------------------------------------------------------------------- administradores
create table if not exists public.administradores (
  email text primary key check (email = lower(email) and position('@' in email) > 1),
  nombre text,
  creado_en timestamptz not null default now()
);
alter table public.administradores enable row level security;

create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.administradores
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.es_admin() from public;
grant execute on function public.es_admin() to anon, authenticated;

drop policy if exists "cada admin se ve a sí mismo" on public.administradores;
create policy "cada admin se ve a sí mismo" on public.administradores
  for select to authenticated using (email = lower(coalesce(auth.jwt() ->> 'email', '')));

-- fecha de actualización automática
create or replace function public.tocar_actualizado() returns trigger
language plpgsql as $$
begin
  new.actualizado_en := now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------- categorías
create table if not exists public.categorias (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nombre text not null check (char_length(nombre) between 2 and 60),
  descripcion text not null default '',
  orden int not null default 0,
  creado_en timestamptz not null default now()
);

-- ----------------------------------------------------------------------------- Novedades IA
create table if not exists public.articulos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  tipo text not null default 'noticia' check (tipo in ('noticia', 'analisis', 'opinion')),
  formato text,
  titulo text not null check (char_length(titulo) between 3 and 240),
  bajada text not null default '',
  cuerpo text not null default '',
  categoria text references public.categorias (slug) on update cascade on delete set null,
  etiquetas text[] not null default '{}',
  portada text,
  portada_alt text,
  portada_credito text,
  video text,
  fuente text,
  fuente_url text,
  medio text,
  url_externa text,
  asistida_ia boolean not null default false,
  destacado boolean not null default false,
  estado text not null default 'borrador' check (estado in ('borrador', 'programado', 'publicado')),
  publicado_en timestamptz,
  actualizado_en timestamptz not null default now(),
  creado_en timestamptz not null default now(),
  constraint programada_con_fecha check (estado <> 'programado' or publicado_en is not null)
);
create index if not exists articulos_visibles on public.articulos (estado, publicado_en desc);
create index if not exists articulos_categoria on public.articulos (categoria);
drop trigger if exists articulos_actualizado on public.articulos;
create trigger articulos_actualizado before update on public.articulos
  for each row execute function public.tocar_actualizado();

-- ----------------------------------------------------------------------------- biografía
create table if not exists public.perfil (
  id int primary key default 1 check (id = 1),
  datos jsonb not null,
  actualizado_en timestamptz not null default now()
);
drop trigger if exists perfil_actualizado on public.perfil;
create trigger perfil_actualizado before update on public.perfil
  for each row execute function public.tocar_actualizado();

create table if not exists public.trayectoria (
  clave text primary key check (clave ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  cuando text not null,
  orden int not null default 0,
  ambito text not null default '',
  titulo text not null,
  texto text not null default '',
  foto text,
  visible boolean not null default true
);

create table if not exists public.proyectos (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nombre text not null,
  tipo text not null default '',
  estado text not null default '',
  anio text not null default '',
  resumen text not null default '',
  detalle text not null default '',
  funciones text[] not null default '{}',
  tecnologia text[] not null default '{}',
  orden int not null default 0,
  visible boolean not null default true
);

-- ----------------------------------------------------------------------------- publicaciones
create table if not exists public.publicaciones (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  tipo text not null check (tipo in ('doctrina', 'investigacion', 'ponencia', 'opinion')),
  subtipo text,
  titulo text not null,
  medio text not null,
  fecha text check (fecha is null or fecha ~ '^\d{4}(-\d{2}(-\d{2})?)?$'),
  resumen text,
  url text not null default '',
  enlace text,
  pdf text,
  codigo text,
  etiquetas text[] not null default '{}',
  idioma text not null default 'es',
  distincion text,
  visible boolean not null default true,
  actualizado_en timestamptz not null default now()
);
drop trigger if exists publicaciones_actualizado on public.publicaciones;
create trigger publicaciones_actualizado before update on public.publicaciones
  for each row execute function public.tocar_actualizado();

create table if not exists public.menciones (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  titulo text not null,
  institucion text not null,
  fecha text check (fecha is null or fecha ~ '^\d{4}(-\d{2}(-\d{2})?)?$'),
  descripcion text not null default '',
  referencia text,
  url text not null default '',
  visible boolean not null default true
);

create table if not exists public.prensa (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  medio text not null,
  titulo text not null,
  fecha text check (fecha is null or fecha ~ '^\d{4}(-\d{2}(-\d{2})?)?$'),
  url text not null,
  tema text not null default '',
  tipo text not null default 'Nota',
  visible boolean not null default true
);

-- ----------------------------------------------------------------------------- sugerencias (fuentes RSS)
-- Notas detectadas en fuentes confiables para que el autor decida si las comenta.
-- Nunca se publican solas: solo el autor crea notas desde el panel.
create table if not exists public.fuentes (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nombre text not null,
  url text not null check (url ~ '^https://'),
  seccion text not null default 'ia',
  temas text[] not null default '{}',
  idioma text not null default 'en',
  activa boolean not null default true,
  orden int not null default 0
);

create table if not exists public.sugerencias (
  id uuid primary key default gen_random_uuid(),
  fuente text not null,
  titulo text not null,
  url text not null unique,
  extracto text,
  publicada_en timestamptz,
  estado text not null default 'nueva' check (estado in ('nueva', 'usada', 'descartada')),
  creada_en timestamptz not null default now()
);
create index if not exists sugerencias_recientes on public.sugerencias (estado, publicada_en desc);

-- ----------------------------------------------------------------------------- visitas (anónimas)
create table if not exists public.visitas (
  id bigint generated always as identity primary key,
  ruta text not null,
  referente text,
  pais text,
  dispositivo text,
  creada_en timestamptz not null default now()
);
create index if not exists visitas_fecha on public.visitas (creada_en desc);

-- ----------------------------------------------------------------------------- seguridad (RLS)
alter table public.categorias enable row level security;
alter table public.articulos enable row level security;
alter table public.perfil enable row level security;
alter table public.trayectoria enable row level security;
alter table public.proyectos enable row level security;
alter table public.publicaciones enable row level security;
alter table public.menciones enable row level security;
alter table public.prensa enable row level security;
alter table public.fuentes enable row level security;
alter table public.sugerencias enable row level security;
alter table public.visitas enable row level security;

-- lectura pública de lo publicado
drop policy if exists "lectura pública" on public.categorias;
create policy "lectura pública" on public.categorias for select to anon, authenticated using (true);

drop policy if exists "lectura pública" on public.articulos;
create policy "lectura pública" on public.articulos for select to anon, authenticated
  using (estado in ('publicado', 'programado') and (publicado_en is null or publicado_en <= now()));

drop policy if exists "lectura pública" on public.perfil;
create policy "lectura pública" on public.perfil for select to anon, authenticated using (true);

drop policy if exists "lectura pública" on public.trayectoria;
create policy "lectura pública" on public.trayectoria for select to anon, authenticated using (visible);

drop policy if exists "lectura pública" on public.proyectos;
create policy "lectura pública" on public.proyectos for select to anon, authenticated using (visible);

drop policy if exists "lectura pública" on public.publicaciones;
create policy "lectura pública" on public.publicaciones for select to anon, authenticated using (visible);

drop policy if exists "lectura pública" on public.menciones;
create policy "lectura pública" on public.menciones for select to anon, authenticated using (visible);

drop policy if exists "lectura pública" on public.prensa;
create policy "lectura pública" on public.prensa for select to anon, authenticated using (visible);

-- el panel: todo, solo para administradores
do $$
declare t text;
begin
  foreach t in array array['categorias', 'articulos', 'perfil', 'trayectoria', 'proyectos', 'publicaciones', 'menciones', 'prensa', 'fuentes', 'sugerencias'] loop
    execute format('drop policy if exists "administración" on public.%I', t);
    execute format('create policy "administración" on public.%I for all to authenticated using (public.es_admin()) with check (public.es_admin())', t);
  end loop;
end $$;

drop policy if exists "administración lee visitas" on public.visitas;
create policy "administración lee visitas" on public.visitas for select to authenticated using (public.es_admin());
-- las visitas las escribe solo el servidor (clave de servicio)

-- ----------------------------------------------------------------------------- archivos (Storage)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('medios', 'medios', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']),
  ('documentos', 'documentos', true, 26214400, array['application/pdf'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "admin sube archivos" on storage.objects;
create policy "admin sube archivos" on storage.objects for insert to authenticated
  with check (bucket_id in ('medios', 'documentos') and public.es_admin());

drop policy if exists "admin cambia archivos" on storage.objects;
create policy "admin cambia archivos" on storage.objects for update to authenticated
  using (bucket_id in ('medios', 'documentos') and public.es_admin());

drop policy if exists "admin borra archivos" on storage.objects;
create policy "admin borra archivos" on storage.objects for delete to authenticated
  using (bucket_id in ('medios', 'documentos') and public.es_admin());

drop policy if exists "admin lista archivos" on storage.objects;
create policy "admin lista archivos" on storage.objects for select to authenticated
  using (bucket_id in ('medios', 'documentos') and public.es_admin());
