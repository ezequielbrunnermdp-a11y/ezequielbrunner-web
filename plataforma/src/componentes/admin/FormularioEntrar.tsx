'use client';
// Acceso al panel: con contraseña o con un enlace al correo (sin contraseña).
import { useState } from 'react';
import { entrarConClave, enviarEnlace, recuperarClave } from '@/app/admin/acciones';
import { Enviar, Formulario } from './Formulario';

export default function FormularioEntrar({ siguiente }: { siguiente: string }) {
  const [modo, setModo] = useState<'clave' | 'enlace' | 'recuperar'>('clave');
  return (
    <>
      <div className="acceso__modos" role="tablist" aria-label="Forma de entrar">
        <button type="button" role="tab" aria-selected={modo === 'clave'} onClick={() => setModo('clave')}>
          Con contraseña
        </button>
        <button type="button" role="tab" aria-selected={modo === 'enlace'} onClick={() => setModo('enlace')}>
          Con un enlace al correo
        </button>
      </div>

      {modo === 'clave' ? (
        <Formulario key="clave" accion={entrarConClave} className="formulario">
          <input type="hidden" name="siguiente" value={siguiente} />
          <div className="campo">
            <label htmlFor="email">Correo</label>
            <input id="email" name="email" type="email" autoComplete="username" inputMode="email" required />
          </div>
          <div className="campo">
            <label htmlFor="clave">Contraseña</label>
            <input id="clave" name="clave" type="password" autoComplete="current-password" required />
          </div>
          <div className="acciones">
            <Enviar>Entrar</Enviar>
            <button type="button" className="btn btn--texto" onClick={() => setModo('recuperar')}>
              Olvidé la contraseña
            </button>
          </div>
        </Formulario>
      ) : null}

      {modo === 'enlace' ? (
        <Formulario key="enlace" accion={enviarEnlace} className="formulario">
          <div className="campo">
            <label htmlFor="email-enlace">Correo</label>
            <input id="email-enlace" name="email" type="email" autoComplete="username" inputMode="email" required />
            <span className="campo__ayuda">Te mandamos un enlace de un solo uso. Sirve para entrar desde el celular sin escribir la contraseña.</span>
          </div>
          <div className="acciones">
            <Enviar>Enviarme el enlace</Enviar>
          </div>
        </Formulario>
      ) : null}

      {modo === 'recuperar' ? (
        <Formulario key="recuperar" accion={recuperarClave} className="formulario">
          <div className="campo">
            <label htmlFor="email-recuperar">Correo</label>
            <input id="email-recuperar" name="email" type="email" autoComplete="username" inputMode="email" required />
          </div>
          <div className="acciones">
            <Enviar>Enviar enlace para cambiarla</Enviar>
            <button type="button" className="btn btn--texto" onClick={() => setModo('clave')}>
              Volver
            </button>
          </div>
        </Formulario>
      ) : null}
    </>
  );
}
