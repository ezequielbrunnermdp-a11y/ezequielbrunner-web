# Manual: cómo actualizar el sitio

Las noticias y las vacantes se cargan en la planilla **«Sitio web – Actualidad y vacantes»** de
Google Drive. No hace falta tocar código ni publicar nada en Netlify: el sitio revisa la planilla
cada 5 minutos. Si la planilla todavía no está conectada, seguí antes `docs/PLANILLA.md`.

Una regla para las dos pestañas: **no cambies los títulos de la primera fila**. El orden de las
columnas sí se puede cambiar.

---

## Actualidad IA: sumar una noticia

1. Abrí la planilla, pestaña **Actualidad**.
2. Agregá una fila:

   | Columna | Qué poner | Ejemplo |
   | --- | --- | --- |
   | Fecha | La de la noticia | `20/12/2026` |
   | Título | El titular del medio | `La Corte activa la IA para agilizar la justicia` |
   | Medio | Nombre del medio (si queda vacío, el sitio usa el dominio) | `Infobae` |
   | Enlace | La dirección completa de la nota original | `https://www.infobae.com/…` |
   | Imagen (opcional) | Dirección de una imagen | vacío |
   | Tema (opcional) | Una o dos palabras | `Justicia` |
   | Publicar | `Sí` para mostrarla, `No` para guardarla sin mostrar | `Sí` |

3. Listo: aparece en 5 minutos como máximo.

Detalles:

- **Imagen**: si la dejás vacía, el sitio usa la imagen que el propio medio prepara para compartir
  la nota. Si el medio no tiene, muestra el nombre del medio en su lugar.
- **Orden**: de la más nueva a la más vieja, según la fecha. Si cargás el mismo enlace dos veces,
  se muestra una sola.
- **Sacar una noticia**: poné `No` en Publicar o borrá la fila.
- El sitio solo muestra el titular, el medio y la fecha, con enlace a la nota original. No copies
  el texto de la nota en la planilla.

Una fila sin fecha, sin título o con un enlace incompleto (sin `https://`) no se muestra.

## Trabajá con nosotros: vacantes

Pestaña **Vacantes**, una fila por búsqueda:

| Columna | Qué poner |
| --- | --- |
| Establecimiento | Elegilo de la lista: `Puerto de Palos – Casino Central`, `Puerto de Palos – Puerto de Mar del Plata`, `El Cóndor Coffee Shop` o `Bendu Arena – Sector de barras` |
| Puesto | `Barista`, `Bartender`, `Encargado de turno`… |
| Descripción | Opcional: requisitos o tareas, en una o dos oraciones |
| Jornada | Opcional: `Completa`, `Part-time`, `Fines de semana`, `Por evento`… |
| Estado | `Activa`, `Pausada` o `Cerrada` |
| Fecha | Cuándo se abrió la búsqueda |

- **Publicar**: fila con estado `Activa`.
- **Actualizar**: editá la fila.
- **Desactivar**: cambiá el estado a `Pausada` o `Cerrada` (o borrá la fila). Deja de verse en 5
  minutos.

Si un establecimiento no tiene búsquedas activas, el sitio dice «No hay búsquedas abiertas en este
momento» y ofrece **Dejar mi CV para próximas búsquedas**.

### Cómo llegan las postulaciones

El botón **Postularme** abre el correo de la persona, dirigido a `rrhhmdpgastronomia@gmail.com`,
con el asunto ya armado:

- `Postulación · Barista · El Cóndor Coffee Shop`, cuando se postula a una búsqueda.
- `CV para futuras búsquedas · Bendu Arena – Sector de barras`, cuando deja el CV sin búsqueda abierta.

La persona adjunta su CV y envía. El sitio no guarda ni recibe ningún dato. Para ordenar la
bandeja de Gmail podés buscar, por ejemplo, `subject:(Postulación "El Cóndor")` y crear un filtro
con etiqueta por establecimiento.

## Publicaciones, experiencia y perfil

Cambian poco y viven en archivos de `plataforma/content/`, así que se editan en el repositorio:

| Archivo | Qué contiene |
| --- | --- |
| `publicaciones.json` | Trabajos propios, prensa y citas (todo con enlace a la fuente) |
| `trayectoria.json` | La cronología de Experiencia |
| `proyectos.json` | Tecnología aplicada |
| `formacion.json` | Estudios |
| `perfil.json` | Nombre, presentación, facetas y enlaces de contacto |
| `establecimientos.json` | Los cuatro establecimientos del portal de empleo |

En GitHub: abrí el archivo, tocá el lápiz, editá y elegí **Create a new branch** y **Propose
changes**. Netlify arma una vista previa del cambio; si se ve bien, uní el *pull request* y se
publica solo. Si algún dato tiene un error de formato, la publicación falla y el sitio publicado
queda como estaba.

Una publicación nueva lleva estos campos:

```json
{
  "id": "un-identificador-unico",
  "tipo": "doctrina",
  "titulo": "Título exacto",
  "medio": "SAIJ",
  "pais": "Argentina",
  "fecha": "2026-12-20",
  "url": "https://enlace-a-la-publicacion-original",
  "nota": null,
  "idioma": "es",
  "ambito": "derecho"
}
```

`tipo` puede ser `doctrina`, `investigacion`, `opinion`, `ponencia`, `prensa` (una nota de un medio
sobre él) o `cita` (un trabajo de otra persona que lo cita). `ambito` es `derecho` o
`gastronomia`. Si no se conoce el día, la fecha puede ser `2026-12` o `2026`; si no se conoce,
`null`. Antes de sumar una mención, comprobá que el enlace abra y que se refiera a él.

## Fotos

Las originales están en `tools/imagenes/fuente/`. Para cambiar una, reemplazá el archivo por otro
con el mismo nombre y, dentro de `plataforma/`, corré `npm run imagenes`: genera las versiones
optimizadas en `public/img/`. Conviene que sean fotos horizontales de al menos 1800 px de ancho;
el sitio las muestra en blanco y negro.
