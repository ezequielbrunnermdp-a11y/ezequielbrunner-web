# Manual del panel

El panel está en **ezequielbrunner.com/admin**. Funciona igual en el celular y en la computadora.
En el celular conviene agregarlo a la pantalla de inicio (Safari o Chrome → Compartir → «Agregar a
inicio»): se abre como una app.

Antes de usarlo por primera vez tiene que estar configurado Supabase (`docs/SUPABASE.md`). Si ves
«configuración pendiente», falta ese paso.

---

## Entrar

- **Con contraseña**: correo y contraseña.
- **Con un enlace al correo**: escribís tu correo y te llega un enlace de un solo uso. Es lo más
  cómodo en el celular.
- **Olvidé la contraseña**: te llega un enlace para elegir una nueva.

La sesión queda abierta en ese dispositivo hasta que toques **Salir**. Cambiás la contraseña en
**Cuenta** (mínimo 12 caracteres).

## Inicio

Un resumen: cuántas notas hay publicadas, programadas y en borrador; cuántas sugerencias nuevas
esperan; las últimas notas que editaste, y las visitas de los últimos 7 días con las páginas más
leídas.

---

## Novedades IA: escribir una nota

**Novedades IA → Nueva nota.**

1. **Título** y **bajada** (una o dos oraciones; es lo que se ve al compartir por WhatsApp).
2. **Texto**. La barra de arriba agrega subtítulos, negrita, cursiva, citas, listas, enlaces y fotos
   dentro del texto. La pestaña **Ver** muestra cómo queda.
3. **Clasificación**
   - **Tipo**: *Noticia comentada* (una novedad con tu lectura), *Análisis* o *Opinión*.
   - **Categoría** y **etiquetas**.
   - **Formato** (opcional): Columna, Carta al director, Entrevista…
4. **Fuente**. En las noticias es obligatoria: nombre del medio y enlace a la información original.
   Si el borrador se armó con IA, la casilla correspondiente queda marcada y la nota lo aclara al
   final.
5. **Imagen y video**
   - **Foto de portada**: tocá «Subir» y elegí una foto del celular. Se achica sola antes de subir.
     Completá qué se ve en la foto y, si no es tuya, el crédito. Usá solo fotos con permiso.
   - Sin foto, la nota usa una de las imágenes de metal de la serie del sitio.
   - **Video**: pegá el enlace de YouTube o Vimeo.
6. **Publicada en otro medio**: para cartas y columnas que salieron en un diario. La nota muestra
   el botón «Leer en…» con el enlace al original.
7. **Estado**
   - **Borrador**: no se ve en el sitio.
   - **Programada**: se publica sola el día y la hora que elijas (hora de Argentina).
   - **Publicada**: visible. Si dejás la fecha vacía, toma la de ahora. Para cargar una nota vieja
     podés poner su fecha original, o marcar «No se conoce la fecha original».
8. **Nota principal**: la pone arriba de todo en Novedades IA y en la portada. Reemplaza a la
   anterior.
9. **Guardar** o **Guardar y ver vista previa**. La vista previa muestra la nota exactamente como
   va a quedar, aunque sea un borrador.

Las notas publicadas aparecen en el sitio en segundos. Las programadas, a los pocos minutos de la
hora elegida. El RSS y el mapa del sitio para buscadores se actualizan solos.

**Dirección de la nota**: se arma sola con el título. Si la cambiás después de publicar, los
enlaces que ya se compartieron dejan de funcionar.

### Editar, ocultar o borrar

En **Novedades IA** está la lista, con filtros por estado y búsqueda. Abrí una nota, cambiá lo que
quieras y guardá. Para sacarla del sitio sin perderla, pasala a **Borrador**. **Eliminar nota**
(al final) pide confirmación y no se puede deshacer.

---

## Sugerencias: la actualización diaria

Dos veces por día (9:15 y 18:15, hora de Argentina) el sitio revisa 15 fuentes especializadas en IA,
tecnología y derecho, y deja lo nuevo en **Sugerencias**: título, medio, fecha, un extracto breve y
el enlace. **No publica nada por su cuenta.** El botón **Buscar novedades ahora** hace la revisión en
el momento.

En cada sugerencia:

- **Escribir nota**: crea un borrador con la fuente y el enlace ya cargados.
- **Borrador con IA** (solo si se configuró la clave de Anthropic): arma un primer borrador a partir
  del extracto, sin agregar datos que no estén ahí, y deja al final preguntas para que completes tu
  análisis. Siempre queda como borrador y marcado como asistido por IA.
- **Descartar**: la saca de la lista.

Una rutina posible: diez minutos por día en el celular, elegir una o dos novedades y escribir qué
significan para el derecho o para la gestión de empresas. Eso es lo que distingue la sección de un
agregador de noticias.

**Reglas que conviene respetar siempre**

- No copiar textos de otros medios: resumir con tus palabras, citar entre comillas lo puntual y
  enlazar la fuente.
- No publicar como propio un texto generado por IA sin revisarlo y completarlo.
- Fotos solo con permiso de uso y con crédito.

Las fuentes se agregan o se desactivan en Supabase → **Table Editor → fuentes** (columna `activa`).
Tienen que ofrecer RSS o Atom.

---

## Biografía (Sobre mí)

- **Perfil**: nombre, rol, la biografía (cada párrafo separado por una línea en blanco), los datos
  breves (una línea por dato, con el formato `Clave: valor`), los enlaces y la foto.
- **Cronología**: los hitos de la línea de tiempo. «Cuándo» acepta textos como `2024`,
  `Abril de 2026` o `En curso`. «Orden» define la posición (los números bajos van primero).
- **Proyectos**: nombre, estado, año, resumen, funciones (una por línea) y tecnología.

Todo lo que se escribe acá aparece en el sitio: solo información real y comprobable. La carrera de
Abogacía figura como «en curso».

## Publicaciones (doctrina, investigación, ponencias, opinión)

Cada publicación lleva título, tipo, medio o editorial, fecha (`AAAA-MM-DD`, `AAAA-MM` o `AAAA`),
resumen, enlace y, si querés, el **PDF** (hasta 25 MB). Las de doctrina, investigación y ponencias
tienen su propia página en el sitio. La casilla **Visible** las muestra u oculta sin borrarlas.

## Menciones y prensa

- **Menciones**: publicaciones de terceros que te mencionan (por ejemplo, un dossier).
- **Prensa**: notas, entrevistas, reseñas o columnas en medios, con su enlace.

## Categorías

Las categorías de Novedades IA: nombre, descripción y orden. Si borrás una, sus notas quedan sin
categoría (no se borran).

---

## Si algo no anda

| Lo que ves | Qué pasa |
| --- | --- |
| «Configuración pendiente» | Falta conectar Supabase (`docs/SUPABASE.md`). |
| «Tu cuenta no tiene permiso» | El correo con el que entraste no está en la tabla `administradores`. |
| «El enlace venció o ya se usó» | Pedí otro enlace; cada uno sirve una sola vez. |
| La foto no sube | Tiene que ser JPG, PNG, WebP, AVIF o GIF (el iPhone convierte sus fotos a JPG al elegirlas desde el celular). Los PDF, hasta 25 MB. |
| Un cambio no aparece en el sitio | Revisá que la nota esté **Publicada** y que la fecha no sea futura. Recargá la página. |
| No llegan sugerencias | La búsqueda automática corre solo en el sitio publicado. Probá «Buscar novedades ahora». |
