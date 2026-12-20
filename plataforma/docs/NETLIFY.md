# Netlify: cómo se publica ezequielbrunner.com

ezequielbrunner.com se construye desde esta carpeta. Lo indica el `netlify.toml` de la raíz del
repositorio (`base = "plataforma"`), y `plataforma/netlify.toml` repite la misma configuración:
comando `npm run build`, carpeta `.next` y Node 22. En la interfaz de Netlify no hace falta
cambiar nada: lo que dice el archivo pisa lo que diga la interfaz.

Cada cambio dentro de `plataforma/` que llega a la rama `main` se publica solo. Lo que guarda Pulso
Informativo (`pulso-news/`, `public/pulso-informativo/`, `.github/`) queda afuera: no dispara
publicaciones ni consume créditos.

Las noticias y las vacantes **no** necesitan publicar: se cargan en la planilla de Google y el
sitio las toma en 5 minutos (`docs/MANUAL.md`).

## Créditos

Cada publicación consume créditos de Netlify. Si la cuenta agota los del período, Netlify saltea
las publicaciones: el sitio queda como estaba, sin errores a la vista. Se revisa en **Netlify → tu
equipo → Usage / Billing**.

El sitio usa funciones del servidor para las páginas que se actualizan solas (portada, Actualidad
IA y Trabajá con nosotros, cada 5 minutos como máximo y solo si alguien las visita). En un sitio
personal, lo que más pesa suele ser cada publicación.

## 1. Ver un cambio antes de publicarlo

**A. Vista previa en Netlify.** Cada *pull request* contra `main` genera su propia dirección de
prueba, del tipo `https://deploy-preview-12--bucolic-lokum-643724.netlify.app`. El sitio publicado
no se toca hasta unir el cambio.

**B. En tu computadora.** Con Node.js 22:

```bash
cd plataforma
npm install
npm run build
npm start          # http://localhost:3000
```

## 2. Publicar

1. Uní el cambio con `main` (desde GitHub, con un *pull request*).
2. Netlify construye y publica solo. Tarda unos minutos.
3. Revisá la portada, Publicaciones, Experiencia, Actualidad IA y Trabajá con nosotros, en la
   computadora y en el celular.

## 3. Variables de entorno

**Project configuration → Environment variables → Add a variable**, alcance *Builds, Functions y
Runtime*. Un cambio de variables se aplica en la próxima publicación (**Deploys → Trigger deploy →
Deploy site**).

| Variable | Para qué | ¿Obligatoria? |
| --- | --- | --- |
| `PLANILLA_ID` | ID de la planilla de Google de noticias y vacantes (`docs/PLANILLA.md`) | Para cargar noticias y vacantes sin tocar código |
| `PLANILLA_GID_ACTUALIDAD` | Número de la pestaña «Actualidad» | Recomendada |
| `PLANILLA_GID_VACANTES` | Número de la pestaña «Vacantes» | Recomendada |
| `NEXT_PUBLIC_SITIO_URL` | `https://ezequielbrunner.com`. Si falta, usa esa misma dirección | No |

Ninguna es secreta. Sin `PLANILLA_ID`, el sitio muestra las noticias de `content/actualidad.json`
y no muestra vacantes.

Las variables del sitio anterior (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAILS`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`) ya no se usan.
Se pueden borrar de Netlify.

## 4. Volver atrás

Netlify → **Deploys** → elegí una publicación anterior → **Publish deploy**. Vuelve en segundos.
Ojo: la próxima publicación automática la reemplaza; para que el cambio sea definitivo, revertí el
*pull request* en GitHub.

## Direcciones del sitio anterior

Las direcciones viejas que pueden estar enlazadas desde afuera (`/novedades-ia/…`, `/gastronomia`,
`/trayectoria`, `/sobre-mi`, `/article.html`, la foto de perfil, las imágenes para compartir)
redirigen a su lugar en el sitio nuevo. Están en `plataforma/next.config.ts`.
