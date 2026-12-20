# Netlify: cómo se publica ezequielbrunner.com

ezequielbrunner.com se construye desde esta carpeta. Lo indica el `netlify.toml` de la raíz del
repositorio (`base = "plataforma"`), y `plataforma/netlify.toml` repite la misma configuración:
comando `npm run build`, carpeta `.next` y Node 22. En la interfaz de Netlify no hace falta
cambiar nada: lo que dice el archivo pisa lo que diga la interfaz.

Cada cambio dentro de `plataforma/` que llega a la rama `main` se publica solo. Lo que guarda Pulso
Informativo (`pulso-news/`, `public/pulso-informativo/`, `.github/`) queda afuera: no dispara
publicaciones ni consume créditos.

---

## Créditos de Netlify

Cada publicación consume créditos. Si la cuenta agota los del período, Netlify saltea las
publicaciones: el sitio queda como estaba, sin errores a la vista, hasta que haya créditos de
nuevo. Se revisa en **Netlify → tu equipo → Usage / Billing**: o se espera al próximo ciclo o se
amplía el plan.

Las notas que se publican desde el panel **no** consumen una publicación: se guardan en Supabase y
el sitio las muestra en pocos minutos.

## 1. Ver un cambio antes de publicarlo

**A. Vista previa en Netlify.** Cada *pull request* contra `main` genera su propia dirección de
prueba, del tipo `https://deploy-preview-12--bucolic-lokum-643724.netlify.app`. El sitio publicado
no se toca hasta unir el cambio.

**B. En tu computadora.** Necesitás Node.js 22 instalado:

```bash
cd plataforma
npm install
npm run build
npm start          # abre http://localhost:3000
```

(`npm run dev` sirve para trabajar con recarga automática.)

**C. Vista previa de una sola página**, sin servidor: `npm run vista-previa` (ver el README).

## 2. Publicar

1. Uní el cambio con `main` (desde GitHub, con un *pull request*).
2. Netlify construye y publica solo. Tarda unos minutos.
3. Revisá: la portada, Sobre mí, Novedades IA, una nota, compartir una nota por WhatsApp (tiene que
   aparecer la imagen) y `/admin`.

Netlify instala solo el adaptador de Next.js. El sitio usa funciones del servidor (panel, imágenes
para compartir, vistas previas) y una función programada (`netlify/functions/sugerencias.mts`) que
busca novedades dos veces por día. Todo consume créditos según el uso; en un sitio personal, lo que
más pesa suele ser cada publicación.

## 3. Variables de entorno

**Project configuration → Environment variables → Add a variable**. Alcance: **Builds, Functions y
Runtime**. Marcá «Contains secret values» en las secretas. Cualquier cambio de variables se aplica
recién en la próxima publicación (**Deploys → Trigger deploy → Deploy site**).

| Variable | Para qué | ¿Obligatoria? |
| --- | --- | --- |
| `NEXT_PUBLIC_SITIO_URL` | `https://ezequielbrunner.com` (enlaces, sitemap, imágenes para compartir). Si falta, usa esa misma dirección | No |
| `NEXT_PUBLIC_SUPABASE_URL` | Dirección del proyecto de Supabase | Para el panel |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública de Supabase | Para el panel |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave secreta de Supabase (**secreta**) | Para la búsqueda automática y las visitas |
| `ADMIN_EMAILS` | Correos que pueden entrar, separados por coma (filtro extra) | No |
| `ANTHROPIC_API_KEY` | Activa «Borrador con IA» en Sugerencias (**secreta**) | No |
| `ANTHROPIC_MODEL` | Modelo para los borradores, si querés otro que el predeterminado | No |

Sin las variables de Supabase el sitio funciona con el contenido verificado de `content/` y el
panel muestra «configuración pendiente». Cómo conseguirlas: `docs/SUPABASE.md`, paso 6. La de
Anthropic se crea en console.anthropic.com → API Keys. Cada borrador cuesta unos centavos de dólar.
El pedido va con el *fallback* del lado del servidor activado: si el modelo principal se niega a
responder, el servidor de Anthropic reintenta con un modelo alternativo. Si igual no hay borrador,
el panel lo dice y no guarda nada.

## 4. Volver atrás

- **Inmediato**: Netlify → **Deploys** → elegí una publicación anterior → **Publish deploy**.
  Vuelve en segundos. Ojo: la próxima publicación automática la reemplaza.
- **Definitivo**: en el `netlify.toml` de la raíz, volvé a la versión anterior (sin `base`) y
  publicá a mano (**Trigger deploy**). Netlify vuelve a usar los archivos de la raíz.

## Direcciones del sitio anterior

Las direcciones viejas que pueden estar enlazadas desde afuera (`/gastronomia`, `/trayectoria`,
`/publicaciones`, `/article.html`, la foto de perfil, las imágenes para compartir) redirigen a su
lugar en el sitio nuevo. Están en `plataforma/next.config.ts`.

## Pulso Informativo

No cambia nada: sus archivos (`pulso-news/`, `public/pulso-informativo/`) y su automatización de
GitHub siguen donde están, y sus cambios no disparan publicaciones del sitio. Un detalle: el sitio
anterior, como publicaba la raíz completa, también servía las placas en
`ezequielbrunner.com/public/pulso-informativo/…` (solo las que existían en su última publicación,
del 18 de noviembre de 2026). El sitio nuevo no lo hace. Nada en el repositorio usa esa dirección:
las placas se guardan en GitHub, que es público.
