'use client';
// Estado de la nota: borrador, programada o publicada, con la fecha cuando corresponde.
import { useState } from 'react';
import type { EstadoArticulo } from '@/lib/tipos';
import { ErrorCampo } from './Formulario';

const OPCIONES: { valor: EstadoArticulo; nombre: string; detalle: string }[] = [
  { valor: 'borrador', nombre: 'Borrador', detalle: 'No se ve en el sitio.' },
  { valor: 'programado', nombre: 'Programada', detalle: 'Se publica sola en la fecha elegida.' },
  { valor: 'publicado', nombre: 'Publicada', detalle: 'Visible en el sitio.' },
];

export default function CampoEstado({ estado, fecha, sinFecha }: { estado: EstadoArticulo; fecha: string; sinFecha: boolean }) {
  const [actual, setActual] = useState<EstadoArticulo>(estado);
  const [desconocida, setDesconocida] = useState(sinFecha);
  return (
    <fieldset className="estado">
      <legend>Estado</legend>
      <div className="estado__opciones">
        {OPCIONES.map((o) => (
          <label key={o.valor} className="estado__opcion">
            <input type="radio" name="estado" value={o.valor} checked={actual === o.valor} onChange={() => setActual(o.valor)} />
            <span>
              <strong>{o.nombre}</strong>
              <small>{o.detalle}</small>
            </span>
          </label>
        ))}
      </div>
      {actual !== 'borrador' ? (
        <div className="campo">
          <label htmlFor="fecha">{actual === 'programado' ? 'Publicar el' : 'Fecha de publicación'}</label>
          <input id="fecha" name="fecha" type="datetime-local" defaultValue={fecha} disabled={actual === 'publicado' && desconocida} />
          <ErrorCampo nombre="fecha" />
          <span className="campo__ayuda">
            {actual === 'programado' ? 'Hora de Argentina. El sitio la muestra a partir de ese momento.' : 'Hora de Argentina. Vacía: ahora. Para piezas publicadas antes en otro medio, poné la fecha original.'}
          </span>
          {actual === 'publicado' ? (
            <label className="casilla">
              <input type="checkbox" name="sin_fecha" checked={desconocida} onChange={(e) => setDesconocida(e.target.checked)} />
              No se conoce la fecha original
            </label>
          ) : null}
        </div>
      ) : (
        <input type="hidden" name="fecha" value={fecha} />
      )}
    </fieldset>
  );
}
