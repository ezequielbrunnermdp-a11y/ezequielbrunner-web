# ezequielbrunner.com

Sitio personal de Ezequiel Brunner: quién es, qué publicó sobre derecho e inteligencia artificial,
su experiencia en gestión gastronómica, una sección de actualidad sobre IA y el portal de empleo de
los establecimientos que dirige. Next.js 16 + TypeScript, publicado en Netlify.

No hay base de datos ni panel con contraseña: las noticias y las vacantes se cargan en una planilla
de Google y el sitio las lee solo.

## Secciones

| Dirección | Qué muestra | De dónde sale |
| --- | --- | --- |
| `/` | Portada, Sobre mí, un adelanto de cada sección y contacto | `content/perfil.json` y el resto de `content/` |
| `/publicaciones` | Doctrina, investigación, opinión, ponencias, prensa y citas, siempre con enlace a la fuente original | `content/publicaciones.json` |
| `/experiencia` | Cronología, tecnología aplicada, formación y prensa gastronómica | `content/trayectoria.json`, `proyectos.json`, `formacion.json` |
| `/actualidad` | Noticias de IA, tecnología y derecho, de la más nueva a la más vieja | Planilla, pestaña «Actualidad» |
| `/trabaja-con-nosotros` | Búsquedas por establecimiento y envío de CV por correo | Planilla, pestaña «Vacantes», y `content/establecimientos.json` |
| `/privacidad` | Qué datos trata el sitio | Texto fijo |

## Guías

| Archivo | Para qué |
| --- | --- |
| `docs/MANUAL.md` | El día a día: sumar una noticia; publicar, pausar o cerrar una vacante; sumar una publicación; cambiar fotos |
| `docs/PLANILLA.md` | Conectar la planilla de Google (una sola vez) |
| `docs/NETLIFY.md` | Vista previa, publicación, variables y cómo volver atrás |
| `.env.example` | Variables de entorno |

## Probarlo en la computadora

Requiere Node.js 22.

```bash
cd plataforma
npm install
npm run build && npm start     # http://localhost:3000
# o, con recarga automática:
npm run dev
```

Sin variables de entorno el sitio funciona completo: Actualidad IA muestra las notas de
`content/actualidad.json` y el portal de empleo, las de `content/vacantes.json` (hoy vacía).

## Pruebas

```bash
npm run typecheck
npm test                 # datos, fechas, lectura de la planilla, postulaciones
npm run build
npm run test:e2e         # navegador real, escritorio y celular (levanta el sitio en el puerto 3000)
BASE_URL=https://direccion-de-la-vista-previa.netlify.app npm run test:e2e
```

## Estructura

```
src/app/(sitio)/      páginas
src/componentes/      piezas de la interfaz
src/lib/              datos: contenido.ts (archivos de content/), planilla.ts (Google Sheets),
                      imagen-noticia.ts (imagen de cada noticia), postulacion.ts, seo.ts
src/estilos/sitio.css todo el diseño
content/              contenido verificado
public/img/           fotos optimizadas (las genera `npm run imagenes`)
scripts/imagenes.mjs  convierte las fotos de ../tools/imagenes/fuente/ a AVIF y WebP
```

## Reglas de contenido

- Ezequiel es **estudiante** de Abogacía: el sitio no lo presenta como abogado ni ofrece
  asesoramiento, consultoría o contratación profesional.
- Solo información comprobable y con enlace a la fuente original. No se copian artículos completos.
- No se inventan vacantes: si no hay búsquedas abiertas, la página lo dice y permite dejar el CV.
