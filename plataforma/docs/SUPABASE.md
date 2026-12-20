# Supabase: base de datos, acceso al panel y archivos

Supabase guarda las notas de Novedades IA, la biografía, las publicaciones, las menciones, las
fotos y los PDF, y maneja el acceso a `/admin`. Hasta que esté configurado, el sitio funciona con el
contenido verificado de `content/` y el panel muestra «configuración pendiente». No hay datos de
prueba ni botones simulados.

Se hace una sola vez y lleva unos 20 minutos. No hace falta programar: son clics y copiar y pegar.

---

## 1. Crear el proyecto

1. Entrá a supabase.com y creá una cuenta **con el mismo correo que vas a usar para entrar al
   panel**. El servicio de correo incluido en Supabase solo envía mensajes a los miembros del
   proyecto; así te llegan los enlaces de acceso y de cambio de contraseña.
2. **New project**. Nombre: `ezequielbrunner`. Región: **South America (São Paulo)**, la más
   cercana a Mar del Plata.
3. Elegí una contraseña de base de datos larga y guardala en tu gestor de contraseñas. El sitio no
   la usa; es para emergencias.
4. El plan gratuito alcanza. Dato a tener en cuenta: Supabase pausa los proyectos gratuitos que pasan
   una semana sin actividad. La búsqueda automática de novedades (dos veces por día) consulta la base
   y la mantiene activa. Si alguna vez se pausara, el sitio sigue funcionando con el contenido local y
   el proyecto se reactiva desde el panel de Supabase con un clic.

## 2. Crear las tablas y cargar el contenido inicial

En el proyecto: **SQL Editor → New query**.

1. Abrí `supabase/migraciones/0001_plataforma.sql`, copiá todo, pegalo y tocá **Run**.
   Crea las tablas, los permisos (políticas RLS) y los dos depósitos de archivos:
   `medios` (fotos, hasta 10 MB) y `documentos` (PDF, hasta 25 MB).
2. Nueva consulta. Abrí `supabase/migraciones/0002_contenido_inicial.sql`, copiá, pegá y **Run**.
   Carga lo que hoy está en `content/`: 6 notas de opinión, 16 publicaciones, 2 menciones, 13 notas
   de prensa, 12 hitos de la cronología, 11 proyectos, 6 categorías y 15 fuentes de noticias.

Los dos archivos se pueden volver a ejecutar sin duplicar nada.

## 3. Tu cuenta de administrador

1. **SQL Editor → New query**, con tu correo en minúsculas:

   ```sql
   insert into public.administradores (email) values ('tu-correo@ejemplo.com');
   ```

   Esta tabla es la que manda: solo los correos que figuran acá pueden escribir en la base, subir
   archivos o ver borradores. La regla se aplica en la base de datos, no solo en el sitio.

2. **Authentication → Users → Add user → Create new user**: el mismo correo y una contraseña de 12
   caracteres o más. Marcá **Auto Confirm User**.

3. **Authentication → Sign In / Providers**: desactivá **Allow new users to sign up**. Así nadie
   más puede crearse una cuenta. (Aunque alguien lo lograra, sin estar en `administradores` no
   podría cambiar nada.)

## 4. Direcciones permitidas

**Authentication → URL Configuration**:

- **Site URL**: `https://ezequielbrunner.com`
- **Redirect URLs** (agregá las dos):
  - `https://ezequielbrunner.com/auth/confirmar`
  - `http://localhost:3000/auth/confirmar` (para probar en la computadora)

Si usás vistas previas de Netlify con otra dirección, agregá también
`https://esa-direccion/auth/confirmar`.

## 5. Correos de acceso (recomendado)

Los correos que trae Supabase funcionan si abrís el enlace en el mismo navegador donde lo pediste.
Con estas plantillas el enlace funciona también si abrís el correo en el celular o en la app de
Gmail. **Authentication → Emails → Templates**:

**Magic Link** · Asunto: `Tu enlace para entrar`

```html
<h2>Entrar al panel</h2>
<p>Tocá el enlace para entrar a ezequielbrunner.com/admin. Vale una sola vez y vence en una hora.</p>
<p><a href="{{ .SiteURL }}/auth/confirmar?token_hash={{ .TokenHash }}&type=email&siguiente=/admin">Entrar al panel</a></p>
<p>Si no lo pediste, ignorá este correo.</p>
```

**Reset Password** · Asunto: `Cambiar la contraseña`

```html
<h2>Cambiar la contraseña</h2>
<p>Tocá el enlace para elegir una contraseña nueva. Vale una sola vez.</p>
<p><a href="{{ .SiteURL }}/auth/confirmar?token_hash={{ .TokenHash }}&type=recovery">Elegir contraseña nueva</a></p>
<p>Si no lo pediste, ignorá este correo.</p>
```

El servicio de correo incluido en Supabase tiene un límite de pocos mensajes por hora. Para un solo
administrador alcanza. Si en el futuro hubiera más personas, conviene configurar un servidor de
correo propio en **Authentication → Emails → SMTP Settings**.

## 6. Las claves para Netlify

En el botón **Connect** del proyecto (o en **Project Settings → API Keys**):

| Dato en Supabase | Variable en Netlify | ¿Es secreta? |
| --- | --- | --- |
| Project URL (`https://….supabase.co`) | `NEXT_PUBLIC_SUPABASE_URL` | No |
| Publishable key (`sb_publishable_…`) o, en «Legacy», `anon` | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No: solo permite leer lo publicado |
| Secret key (`sb_secret_…`) o, en «Legacy», `service_role` | `SUPABASE_SERVICE_ROLE_KEY` | **Sí**. Nunca la pegues en el sitio ni en un mensaje |

Cómo cargarlas y volver a publicar: `docs/NETLIFY.md`, paso 3.

## 7. Probar

1. Abrí `https://ezequielbrunner.com/admin` (o `http://localhost:3000/admin` en la computadora).
2. Entrá con correo y contraseña. También podés pedir un enlace por correo.
3. En **Novedades IA → Nueva nota** escribí algo, guardalo como borrador y tocá **Guardar y ver
   vista previa**. Los borradores no aparecen en el sitio.

Si dice «Tu cuenta no tiene permiso», el correo con el que entraste no está en `administradores` (o
está escrito distinto).

---

## Qué protege cada cosa

- **Lectura pública**: cualquiera puede leer solo las notas publicadas (y las programadas cuya fecha
  ya llegó) y lo marcado como visible. Borradores y notas programadas a futuro no salen de la base.
- **Escritura**: solo cuentas con sesión iniciada **y** con el correo en `administradores`. La
  clave pública del sitio no puede crear, cambiar ni borrar nada.
- **Archivos**: las fotos y los PDF se pueden ver públicamente (para mostrarlos en el sitio), pero
  solo un administrador puede subirlos, reemplazarlos o borrarlos. Cada depósito acepta solo su tipo
  de archivo y su tamaño máximo.
- **Clave secreta**: la usan el servidor y la búsqueda programada de novedades. Nunca llega al
  navegador.
- **Estadísticas de visitas**: el sitio cuenta páginas vistas sin cookies y sin guardar la IP: solo
  la página, la fecha, el dominio del sitio de procedencia, el país aproximado y si fue celular,
  tableta o computadora. Los buscadores y robots no se cuentan. Solo un administrador puede verlas.

Las reglas se probaron en una base PostgreSQL local con las mismas migraciones: un visitante no puede
escribir ni ver borradores, una cuenta que no es administradora tampoco, y la administradora puede
todo lo previsto.
