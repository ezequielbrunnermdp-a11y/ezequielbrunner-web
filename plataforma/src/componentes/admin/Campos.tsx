// Campos de formulario del panel (se renderizan en el servidor; los errores los pinta el formulario).
import type { ReactNode } from 'react';
import { ErrorCampo } from './Formulario';

type Base = { nombre: string; etiqueta: string; ayuda?: ReactNode; requerido?: boolean; ancho?: 'medio' };

export function Campo({ nombre, etiqueta, ayuda, requerido, ancho, valor, tipo = 'text', max, placeholder, modoTeclado, autocompletar = 'off' }: Base & { valor?: string | number | null; tipo?: string; max?: number; placeholder?: string; modoTeclado?: 'url' | 'email' | 'numeric' | 'text'; autocompletar?: string }) {
  return (
    <div className="campo" data-ancho={ancho}>
      <label htmlFor={`c-${nombre}`}>
        {etiqueta}
        {requerido ? <span className="campo__req"> · obligatorio</span> : null}
      </label>
      <input id={`c-${nombre}`} name={nombre} type={tipo} defaultValue={valor ?? ''} maxLength={max} placeholder={placeholder} inputMode={modoTeclado} autoComplete={autocompletar} />
      <ErrorCampo nombre={nombre} />
      {ayuda ? <span className="campo__ayuda">{ayuda}</span> : null}
    </div>
  );
}

export function Area({ nombre, etiqueta, ayuda, requerido, valor, filas = 4, max }: Base & { valor?: string | null; filas?: number; max?: number }) {
  return (
    <div className="campo">
      <label htmlFor={`c-${nombre}`}>
        {etiqueta}
        {requerido ? <span className="campo__req"> · obligatorio</span> : null}
      </label>
      <textarea id={`c-${nombre}`} name={nombre} defaultValue={valor ?? ''} rows={filas} maxLength={max} />
      <ErrorCampo nombre={nombre} />
      {ayuda ? <span className="campo__ayuda">{ayuda}</span> : null}
    </div>
  );
}

export function Seleccion({ nombre, etiqueta, ayuda, ancho, valor, opciones, vacia }: Base & { valor?: string | null; opciones: { valor: string; nombre: string }[]; vacia?: string }) {
  return (
    <div className="campo" data-ancho={ancho}>
      <label htmlFor={`c-${nombre}`}>{etiqueta}</label>
      <select id={`c-${nombre}`} name={nombre} defaultValue={valor ?? ''}>
        {vacia !== undefined ? <option value="">{vacia}</option> : null}
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.nombre}
          </option>
        ))}
      </select>
      <ErrorCampo nombre={nombre} />
      {ayuda ? <span className="campo__ayuda">{ayuda}</span> : null}
    </div>
  );
}

export function Casilla({ nombre, etiqueta, ayuda, marcado }: Omit<Base, 'requerido'> & { marcado?: boolean }) {
  return (
    <label className="casilla">
      <input type="checkbox" name={nombre} defaultChecked={marcado} />
      <span>
        {etiqueta}
        {ayuda ? <small>{ayuda}</small> : null}
      </span>
    </label>
  );
}

export function Grupo({ titulo, children, ayuda }: { titulo: string; children: ReactNode; ayuda?: ReactNode }) {
  return (
    <fieldset className="grupo">
      <legend>{titulo}</legend>
      {ayuda ? <p className="grupo__ayuda">{ayuda}</p> : null}
      <div className="grupo__campos">{children}</div>
    </fieldset>
  );
}
