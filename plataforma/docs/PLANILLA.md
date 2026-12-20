# Conectar la planilla de Google (una sola vez)

Actualidad IA y Trabajá con nosotros leen dos pestañas de una planilla de Google. El sitio la
descarga como CSV, sin claves ni cuentas vinculadas. Para eso la planilla tiene que estar
compartida como **«Cualquier persona con el enlace: Lector»**.

Eso significa que quien tenga el enlace puede **ver** la planilla (no editarla). Solo contiene lo
que igual se publica en el sitio, así que nunca cargues ahí datos privados: ni postulantes, ni
teléfonos, ni notas internas.

## 1. La planilla

Se llama **«Sitio web – Actualidad y vacantes»** y tiene tres pestañas. La primera fila de cada una
lleva exactamente estos títulos:

**Actualidad**

| Fecha | Título | Medio | Enlace | Imagen (opcional) | Tema (opcional) | Publicar |
| --- | --- | --- | --- | --- | --- | --- |

**Vacantes**

| Establecimiento | Puesto | Descripción | Jornada | Estado | Fecha |
| --- | --- | --- | --- | --- | --- |

**Instrucciones**: una guía corta para quien cargue datos. El sitio no la lee.

Si hubiera que rehacerla, alcanza con crear una planilla nueva con esas pestañas y esos títulos.
El sitio también reconoce algunos sinónimos en los títulos (`URL` o `Link` por Enlace, `Local` por
Establecimiento, `Cargo` por Puesto), y no importa el orden de las columnas.

## 2. Compartirla

En la planilla: **Compartir → Acceso general → Cualquier persona con el enlace → Lector → Listo**.

Para comprobarlo, abrí esta dirección en una ventana privada del navegador, con el ID y el número
de pestaña del paso 3. Tiene que descargar un archivo CSV, no pedir que inicies sesión:

```
https://docs.google.com/spreadsheets/d/ID/export?format=csv&gid=NUMERO
```

## 3. Copiar el ID y los números de pestaña

Abrí la pestaña **Actualidad** y mirá la dirección:

```
https://docs.google.com/spreadsheets/d/1AbC…xyz/edit#gid=123456789
                                       └── ID ──┘          └ número de pestaña
```

Repetí con la pestaña **Vacantes** para su número (la primera pestaña suele ser `0`).

## 4. Cargarlos en Netlify

**Netlify → bucolic-lokum-643724 → Project configuration → Environment variables → Add a
variable**, alcance *Builds, Functions y Runtime*:

| Variable | Valor |
| --- | --- |
| `PLANILLA_ID` | El ID |
| `PLANILLA_GID_ACTUALIDAD` | El número de la pestaña Actualidad |
| `PLANILLA_GID_VACANTES` | El número de la pestaña Vacantes |

No son secretas. Después: **Deploys → Trigger deploy → Deploy site**. Desde ahí, los cambios en la
planilla se ven en el sitio en 5 minutos como máximo, sin volver a publicar.

Si faltan los números de pestaña, el sitio busca las pestañas por su nombre (`Actualidad` y
`Vacantes`), así que no las renombres.

## Cómo se comporta

- El sitio revisa la planilla cada 5 minutos. Las visitas no esperan esa lectura: ven la última
  versión guardada.
- Si Google no responde o la planilla deja de estar compartida, el sitio sigue mostrando la última
  versión buena. No muestra errores ni se queda vacío.
- Al publicar el sitio, si la planilla no se puede leer, arranca con `content/actualidad.json` y
  `content/vacantes.json`.
- La imagen de cada noticia que no trae una propia se busca una vez por día en la página del medio.
