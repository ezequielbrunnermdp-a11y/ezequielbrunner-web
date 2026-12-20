// Lista editable de una colección simple (publicaciones, menciones, prensa, cronología, proyectos,
// categorías): cada elemento se abre y se edita en el lugar; arriba, el formulario para agregar.
import { eliminarFila, guardarFila } from '@/app/admin/acciones';
import { separadorLista, type Campo as CampoConfig, type Coleccion } from '@/lib/admin/colecciones';
import BotonEliminar from './BotonEliminar';
import CampoArchivo from './CampoArchivo';
import { Area, Campo, Casilla, Seleccion } from './Campos';
import { Enviar, Formulario } from './Formulario';

type Fila = Record<string, unknown>;

function valorTexto(campo: CampoConfig, fila: Fila | null): string {
  const v = fila?.[campo.nombre];
  if (v == null) return '';
  if (Array.isArray(v)) return v.join(separadorLista(campo).unir);
  return String(v);
}

function Campos({ c, fila }: { c: Coleccion; fila: Fila | null }) {
  return (
    <div className="grupo__campos">
      {c.campos.map((campo) => {
        const valor = valorTexto(campo, fila);
        const comun = { nombre: campo.nombre, etiqueta: campo.etiqueta, ayuda: campo.ayuda, requerido: campo.requerido };
        switch (campo.tipo) {
          case 'textoLargo':
            return <Area key={campo.nombre} {...comun} valor={valor} filas={campo.max && campo.max > 1000 ? 6 : 3} max={campo.max} />;
          case 'lista':
            return campo.porLinea ? <Area key={campo.nombre} {...comun} valor={valor} filas={4} /> : <Campo key={campo.nombre} {...comun} valor={valor} />;
          case 'seleccion':
            return <Seleccion key={campo.nombre} {...comun} ancho={campo.ancho} valor={valor || campo.opciones?.[0]?.valor} opciones={campo.opciones ?? []} />;
          case 'numero':
            return <Campo key={campo.nombre} {...comun} ancho={campo.ancho} tipo="number" valor={valor || '0'} modoTeclado="numeric" />;
          case 'url':
            return <Campo key={campo.nombre} {...comun} ancho={campo.ancho} tipo="url" valor={valor} modoTeclado="url" placeholder="https://" />;
          case 'archivo':
            return <CampoArchivo key={campo.nombre} nombre={campo.nombre} etiqueta={campo.etiqueta} valor={valor} bucket={campo.bucket ?? 'medios'} acepta={campo.acepta} ayuda={campo.ayuda} />;
          case 'casilla':
            return <Casilla key={campo.nombre} nombre={campo.nombre} etiqueta={campo.etiqueta} marcado={Boolean(fila?.[campo.nombre])} />;
          default:
            return <Campo key={campo.nombre} {...comun} ancho={campo.ancho} valor={valor} max={campo.max} />;
        }
      })}
      {c.visible ? <Casilla nombre="visible" etiqueta="Visible en el sitio" ayuda="Desmarcala para ocultarla sin borrarla." marcado={fila ? fila.visible !== false : true} /> : null}
    </div>
  );
}

export default function EditorColeccion({ c, filas, abiertaNueva = false }: { c: Coleccion; filas: Fila[]; abiertaNueva?: boolean }) {
  return (
    <section className="coleccion" aria-labelledby={`t-${c.id}`}>
      <header className="seccion-panel__cabeza">
        <div>
          <h2 id={`t-${c.id}`}>{c.plural}</h2>
          <p>{c.descripcion}</p>
        </div>
        <span className="contador">{filas.length}</span>
      </header>

      <details className="fila fila--nueva" open={abiertaNueva || undefined}>
        <summary>
          <span className="fila__titulo">Agregar {c.singular}</span>
        </summary>
        <Formulario accion={guardarFila} className="formulario">
          <input type="hidden" name="_coleccion" value={c.id} />
          <Campos c={c} fila={null} />
          <div className="acciones">
            <Enviar>Agregar</Enviar>
          </div>
        </Formulario>
      </details>

      <ul className="filas" role="list">
        {filas.map((fila) => {
          const clave = String(fila[c.clave]);
          const oculta = c.visible && fila.visible === false;
          return (
            <li key={clave}>
              <details className="fila">
                <summary>
                  <span className="fila__titulo">{c.titulo(fila) || '(sin título)'}</span>
                  <span className="fila__detalle">
                    {c.detalle(fila)}
                    {oculta ? <span className="chip">Oculta</span> : null}
                  </span>
                </summary>
                <Formulario accion={guardarFila} className="formulario">
                  <input type="hidden" name="_coleccion" value={c.id} />
                  <input type="hidden" name="_clave" value={clave} />
                  <Campos c={c} fila={fila} />
                  <div className="acciones">
                    <Enviar>Guardar cambios</Enviar>
                  </div>
                </Formulario>
                <form action={eliminarFila} className="fila__borrar">
                  <input type="hidden" name="_coleccion" value={c.id} />
                  <input type="hidden" name="_clave" value={clave} />
                  <BotonEliminar pregunta={`¿Eliminar «${c.titulo(fila)}»? No se puede deshacer.`} />
                </form>
              </details>
            </li>
          );
        })}
      </ul>
      {!filas.length ? <p className="vacio-panel">Todavía no hay nada cargado.</p> : null}
    </section>
  );
}
