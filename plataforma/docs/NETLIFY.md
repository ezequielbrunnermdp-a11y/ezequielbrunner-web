# Netlify: ver el sitio nuevo y, cuando lo apruebes, publicarlo

**Hoy no cambió nada en ezequielbrunner.com.** El sitio publicado sigue siendo el de la raíz del
repositorio. El sitio nuevo vive en la carpeta `plataforma/` y Netlify no lo usa hasta que cambies
una sola configuración (paso 2). Este archivo explica cómo verlo antes, cómo activarlo y cómo
volver atrás.

---

## Antes de empezar: créditos de Netlify

La última vez que se revisó, Netlify estaba **salteando las publicaciones porque la cuenta agotó sus
créditos del período**. Mientras eso siga así no se publica nada (ni el sitio viejo ni el nuevo).
Se revisa en **Netlify → tu equipo → Usage / Billing**: o se espera al próximo ciclo o se amplía el
plan.

Para no gastar créditos de más, el sitio nuevo trae una regla (en `plataforma/netlify.toml`) que
solo publica cuando cambia algo dentro de `plataforma/`. Lo que guarda Pulso Informativo no dispara
publicaciones.

## 1. Verlo antes de publicarlo (sin tocar el sitio actual)

Elegí una de estas opciones:

**A. Vista previa en Netlify (recomendada).** Creá un **sitio aparte** conectado al mismo
repositorio. El sitio publicado no se toca.

1. Netlify → **Add new project → Import an existing project** → GitHub →
   `ezequielbrunner-web`.
2. **Branch to deploy**: `claude/ai-test-webpage-krqlug`.
3. **Base directory**: `plataforma`. El resto (comando y carpeta de publicación) lo toma de
   `plataforma/netlify.toml`.
4. Deploy. Queda en una dirección del tipo `https://algo.netlify.app`, separada de la tuya.
5. Sin las variables de Supabase el sitio funciona con el contenido verificado y el panel muestra
   «configuración pendiente». Para probar el panel, cargá las variables del paso 3 en este sitio
   de prueba y agregá su dirección en Supabase (Authentication → URL Configuration).

**B. En tu computadora.** Necesitás Node.js 22 instalado:

```bash
cd plataforma
npm install
npm run build
npm start          # abre http://localhost:3000
```

(`npm run dev` sirve para trabajar con recarga automática.)

## 2. Publicarlo en ezequielbrunner.com (solo cuando lo apruebes)

1. Uní la rama `claude/ai-test-webpage-krqlug` con `main` (desde GitHub, con un pull request).
2. En el sitio de Netlify que hoy publica ezequielbrunner.com:
   **Project configuration → Build & deploy → Continuous deployment → Build settings → Configure**.
   - **Base directory**: `plataforma`
   - **Build command** y **Publish directory**: dejalos vacíos; los define `plataforma/netlify.toml`
     (`npm run build` y `.next`).
3. Cargá las variables (paso 3).
4. **Deploys → Trigger deploy → Clear cache and deploy site**.
5. Revisá: la portada, Sobre mí, Novedades IA, una nota, compartir una nota por WhatsApp (tiene que
   aparecer la imagen) y `/admin`.

Netlify instala solo el adaptador de Next.js. El sitio usa funciones del servidor (panel, imágenes
para compartir, vistas previas) y una función programada (`netlify/functions/sugerencias.mts`) que
busca novedades dos veces por día. Todo consume créditos según el uso; en un sitio personal, lo que
más pesa suele ser cada publicación.

## 3. Variables de entorno

**Project configuration → Environment variables → Add a variable**. Alcance: **Builds, Functions y
Runtime**. Marcá «Contains secret values» en las secretas. Cualquier cambio de variables se aplica
recién en la próxima publicación.

| Variable | Para qué | ¿Obligatoria? |
| --- | --- | --- |
| `NEXT_PUBLIC_SITIO_URL` | `https://ezequielbrunner.com` (enlaces, sitemap, imágenes para compartir) | Sí |
| `NEXT_PUBLIC_SUPABASE_URL` | Dirección del proyecto de Supabase | Para el panel |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública de Supabase | Para el panel |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave secreta de Supabase (**secreta**) | Para la búsqueda automática y las visitas |
| `ADMIN_EMAILS` | Correos que pueden entrar, separados por coma (filtro extra) | No |
| `ANTHROPIC_API_KEY` | Activa «Borrador con IA» en Sugerencias (**secreta**) | No |
| `ANTHROPIC_MODEL` | Modelo para los borradores, si querés otro que el predeterminado | No |

Cómo conseguir las de Supabase: `docs/SUPABASE.md`, paso 6. La de Anthropic se crea en
console.anthropic.com → API Keys. Cada borrador cuesta unos centavos de dólar. El pedido va con
el *fallback* del lado del servidor activado: si el modelo principal se niega a responder, el
servidor de Anthropic reintenta con un modelo alternativo. Si igual no hay borrador, el panel lo
dice y no guarda nada.

## 4. Volver atrás

- **Inmediato**: Netlify → **Deploys** → elegí la última publicación del sitio anterior →
  **Publish deploy**. Vuelve en segundos.
- **Definitivo**: borrá el **Base directory** (que quede vacío) y volvé a publicar. Netlify vuelve a
  usar el `netlify.toml` y los archivos de la raíz, como hasta ahora.

## Direcciones del sitio anterior

Las direcciones viejas que pueden estar enlazadas desde afuera (`/gastronomia`, `/trayectoria`,
`/publicaciones`, `/article.html`, la foto de perfil, las imágenes para compartir) redirigen a su
lugar en el sitio nuevo. Están en `plataforma/next.config.ts`.

## Pulso Informativo

No cambia nada: sus archivos (`pulso-news/`, `public/pulso-informativo/`) y su automatización de
GitHub siguen donde están, y sus cambios no disparan publicaciones del sitio. Un detalle: el sitio
viejo, como publicaba la raíz completa, también servía las placas en
`ezequielbrunner.com/public/pulso-informativo/…`. El sitio nuevo no lo hace. Nada en el repositorio
usa esa dirección (las placas se guardan en GitHub), pero si alguna herramienta externa las tomaba
de ahí, hay que pasarla a la dirección de GitHub.
