# ezequielbrunner.com — sitio nuevo

Sitio personal de Ezequiel Brunner: **Inicio**, **Sobre mí** y **Novedades IA**, con un panel privado
en `/admin` para publicar sin tocar código. Next.js 16 + TypeScript, Supabase para datos y acceso,
Netlify para publicar.

> Estado: ezequielbrunner.com se construye desde esta carpeta (lo indica el `netlify.toml` de la
> raíz; detalles en `docs/NETLIFY.md`). Hasta que se conecte Supabase (`docs/SUPABASE.md`), el
> sitio muestra el contenido verificado de `content/` y el panel `/admin` avisa que falta la base.

## Guías

| Archivo | Para qué |
| --- | --- |
| `docs/MANUAL.md` | Usar el panel: escribir, programar, subir fotos y PDF, sugerencias diarias |
| `docs/SUPABASE.md` | Crear la base de datos y la cuenta de administrador (una vez) |
| `docs/NETLIFY.md` | Ver el sitio antes de publicarlo, publicarlo y volver atrás |
| `.env.example` | Variables de entorno, con qué es secreto y qué no |

## Probarlo en la computadora

Requiere Node.js 22.

```bash
cd plataforma
npm install
npm run build && npm start     # http://localhost:3000
# o, para trabajar con recarga automática:
npm run dev
```

Sin variables de entorno funciona completo con el contenido de `content/`, y `/admin` muestra
«configuración pendiente». Para probar el panel, copiá `.env.example` como `.env.local` y completá
las claves de Supabase.

## Qué funciona hoy y qué necesita configuración

**Funciona sin configurar nada**

- Las tres secciones, con contenido verificado: 6 cartas y columnas en Novedades IA y
  16 publicaciones (6 trabajos de doctrina en SAIJ, una investigación en SSRN, una ponencia y
  8 columnas y cartas), además de menciones, prensa, cronología y proyectos.
- Portada con la escultura de metal en WebGL. Carga después del texto, ajusta la calidad al
  equipo, se pausa fuera de pantalla o con la pestaña oculta, y pasa a una imagen fija si no hay
  WebGL, si el equipo no da abasto o si el sistema pide menos movimiento.
- Novedades IA con nota principal, categorías, búsqueda, filtros por tipo, página por nota, notas
  relacionadas, botones para compartir, RSS e imagen propia de cada nota para WhatsApp y redes.
- SEO: datos estructurados (`Person`, `NewsArticle` / `OpinionNewsArticle`, `ScholarlyArticle`,
  `BreadcrumbList`), sitemap, robots, Open Graph, direcciones legibles y redirecciones de las
  direcciones del sitio anterior.

**Necesita configuración externa** (está implementado, falta conectarlo)

| Qué | Qué falta | Guía |
| --- | --- | --- |
| Panel `/admin`, notas nuevas, fotos, PDF, biografía editable | Proyecto de Supabase + 3 variables | `docs/SUPABASE.md` |
| Sugerencias automáticas dos veces por día | Lo anterior (la función ya se publica con el sitio) | `docs/NETLIFY.md` |
| Estadísticas de visitas en el panel | Supabase configurado | `docs/SUPABASE.md` |
| «Borrador con IA» (opcional) | `ANTHROPIC_API_KEY` | `docs/NETLIFY.md` |
| Publicar cambios del código en ezequielbrunner.com | Nada: se publica solo al unir con `main`, si la cuenta de Netlify tiene créditos | `docs/NETLIFY.md` |

## Estructura

```
content/              contenido verificado (se usa si no hay base de datos, y para la carga inicial)
docs/                 guías
netlify/functions/    búsqueda programada de novedades
public/img/           fotos (blanco y negro) y la serie «Estudio en metal»
scripts/              imágenes, carga inicial de la base, vista previa estática
src/app/              rutas (sitio público, panel, autenticación, API de visitas)
src/componentes/      piezas de la interfaz (admin/ = panel)
src/escultura/        la escultura WebGL de la portada
src/estilos/          sistema visual (base, portada, editorial, panel)
src/lib/              datos, reglas de Novedades IA, SEO, Supabase, panel
src/vistas/           páginas completas, compartidas por el sitio y la vista previa
supabase/migraciones/ tablas, permisos (RLS), depósitos de archivos y contenido inicial
tests/                pruebas
```

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Compilar y servir como en producción |
| `npm run typecheck` | Revisión de tipos |
| `npm test` | Pruebas de la lógica (fechas, Markdown, búsqueda, sugerencias, panel, contenido) |
| `npm run test:e2e` | Recorrido en el navegador, en computadora y en celular. Antes: `npm run build`. Con `BASE_URL=…` prueba otra dirección |
| `npm run imagenes` | Regenera la serie «Estudio en metal», las imágenes para compartir y los íconos |
| `npm run semilla` | Regenera `supabase/migraciones/0002_contenido_inicial.sql` desde `content/` |
| `npm run vista-previa` | Arma la vista previa estática de una sola página en `dist-vista-previa/` (para verla: `npx serve dist-vista-previa` y abrir `local.html`) |

`scripts/generar-contenido.mjs` y `scripts/preparar-imagenes.py` se usaron una vez para traer las
publicaciones, la prensa y las fotos del sitio anterior. Quedan para dejar registro de dónde salió
cada dato.

## Principios

- Nada inventado: cada publicación, mención o dato de la biografía tiene una fuente publicada. La
  carrera de Abogacía figura en curso.
- Novedades IA no reproduce notas de terceros: resume, cita y enlaza. Lo asistido por IA se aclara.
- El sitio no vende servicios ni tiene botones de contratación.
- Si falta una configuración, la interfaz lo dice. No hay datos de prueba ni funciones simuladas.
