// Formulario completo de una nota de Novedades IA (se usa para crear y para editar).
import { guardarArticulo } from '@/app/admin/acciones';
import { aLocalArgentina } from '@/lib/admin/fechas';
import type { Articulo, Categoria } from '@/lib/tipos';
import CampoArchivo from './CampoArchivo';
import CampoEstado from './CampoEstado';
import { Area, Campo, Casilla, Grupo, Seleccion } from './Campos';
import EditorTexto from './EditorTexto';
import { ErrorCampo, Enviar, Formulario } from './Formulario';

export const NOTA_VACIA: Articulo = {
  slug: '',
  tipo: 'noticia',
  formato: null,
  titulo: '',
  bajada: '',
  cuerpo: '',
  categoria: '',
  etiquetas: [],
  portada: null,
  portadaAlt: null,
  portadaCredito: null,
  video: null,
  fuente: null,
  fuenteUrl: null,
  medio: null,
  urlExterna: null,
  asistidaIA: false,
  destacado: false,
  estado: 'borrador',
  publicadoEn: null,
  actualizadoEn: null,
};

export default function EditorNota({ nota, categorias }: { nota: Articulo; categorias: Categoria[] }) {
  return (
    <Formulario accion={guardarArticulo} className="formulario editor-nota" id="editor-nota">
      {nota.id ? <input type="hidden" name="id" value={nota.id} /> : null}

      <div className="editor-nota__principal">
        <div className="campo campo--titulo">
          <label htmlFor="c-titulo">Título</label>
          <textarea id="c-titulo" name="titulo" defaultValue={nota.titulo} rows={3} maxLength={240} placeholder="Un título propio, informativo y sin exageraciones" />
          <ErrorCampo nombre="titulo" />
        </div>
        <Area nombre="bajada" etiqueta="Bajada" valor={nota.bajada} filas={2} max={600} ayuda="Una o dos oraciones que resumen la nota. Aparece debajo del título y al compartir." />
        <div className="campo">
          <label htmlFor="cuerpo">Texto</label>
          <EditorTexto nombre="cuerpo" valor={nota.cuerpo} />
          <ErrorCampo nombre="cuerpo" />
        </div>
      </div>

      <aside className="editor-nota__lateral">
        <CampoEstado estado={nota.estado} fecha={aLocalArgentina(nota.publicadoEn)} sinFecha={nota.estado === 'publicado' && !nota.publicadoEn && Boolean(nota.id)} />
        <Casilla nombre="destacado" etiqueta="Nota principal de Novedades IA" ayuda="Reemplaza a la principal actual." marcado={nota.destacado} />

        <Grupo titulo="Clasificación">
          <Seleccion
            nombre="tipo"
            etiqueta="Tipo"
            valor={nota.tipo}
            opciones={[
              { valor: 'noticia', nombre: 'Noticia comentada' },
              { valor: 'analisis', nombre: 'Análisis' },
              { valor: 'opinion', nombre: 'Opinión' },
            ]}
          />
          <Seleccion nombre="categoria" etiqueta="Categoría" valor={nota.categoria} vacia="Sin categoría" opciones={categorias.map((c) => ({ valor: c.slug, nombre: c.nombre }))} />
          <Campo nombre="formato" etiqueta="Formato" valor={nota.formato} ayuda="Opcional: Columna, Carta al director, Entrevista…" />
          <Campo nombre="etiquetas" etiqueta="Etiquetas" valor={nota.etiquetas.join(', ')} ayuda="Separadas por comas." />
        </Grupo>

        <Grupo titulo="Fuente" ayuda="Obligatoria en las noticias: el enlace a la información original. No copies el texto de la fuente; resumilo y comentalo.">
          <Campo nombre="fuente" etiqueta="Nombre de la fuente" valor={nota.fuente} placeholder="Por ejemplo: OpenAI, Reuters, Boletín Oficial" />
          <Campo nombre="fuente_url" etiqueta="Enlace a la fuente" tipo="url" modoTeclado="url" valor={nota.fuenteUrl} placeholder="https://" />
          <Casilla nombre="asistida_ia" etiqueta="El borrador se preparó con asistencia de IA" ayuda="Se muestra un aviso al final de la nota." marcado={nota.asistidaIA} />
        </Grupo>

        <Grupo titulo="Imagen y video">
          <CampoArchivo nombre="portada" etiqueta="Foto de portada" valor={nota.portada} bucket="medios" ayuda="Sin foto, la nota usa una de las imágenes de metal de la serie del sitio." />
          <Campo nombre="portada_alt" etiqueta="Descripción de la foto" valor={nota.portadaAlt} ayuda="Qué se ve, para quien no puede verla." />
          <Campo nombre="portada_credito" etiqueta="Crédito de la foto" valor={nota.portadaCredito} ayuda="Obligatorio si la foto no es tuya. Usá solo imágenes con permiso de uso." />
          <Campo nombre="video" etiqueta="Video de YouTube o Vimeo" tipo="url" modoTeclado="url" valor={nota.video} placeholder="https://www.youtube.com/watch?v=…" />
        </Grupo>

        <Grupo titulo="Publicada en otro medio" ayuda="Para cartas y columnas que salieron en un diario: la nota muestra el botón «Leer en…».">
          <Campo nombre="medio" etiqueta="Medio" valor={nota.medio} />
          <Campo nombre="url_externa" etiqueta="Enlace al original" tipo="url" modoTeclado="url" valor={nota.urlExterna} placeholder="https://" />
        </Grupo>

        <Grupo titulo="Dirección">
          <Campo nombre="slug" etiqueta="Dirección de la nota" valor={nota.slug} ayuda={`Vacía: se arma con el título. Queda como ezequielbrunner.com/novedades-ia/${nota.slug || '…'}`} />
        </Grupo>
      </aside>

      <div className="editor-nota__acciones">
        {/* «Guardar» va primero: es el que se usa al apretar Enter */}
        <Enviar nombre="despues" valor="quedarse">
          Guardar
        </Enviar>
        <Enviar nombre="despues" valor="vista-previa" variante="linea">
          <span className="texto-largo">Guardar y ver vista previa</span>
          <span className="texto-corto">Guardar y ver</span>
        </Enviar>
      </div>
    </Formulario>
  );
}
