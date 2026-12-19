'use client';
// Formulario del panel conectado a una acción del servidor. No se vacía si hay errores
// (se conserva lo escrito), muestra el resultado y marca los campos con problemas.
import { createContext, startTransition, useActionState, useContext, useEffect, useRef, type FormEvent, type ReactNode } from 'react';
import type { Resultado } from '@/lib/admin/tipos';

type Accion = (anterior: Resultado, datos: FormData) => Promise<Resultado>;

const Contexto = createContext<{ resultado: Resultado; pendiente: boolean }>({ resultado: null, pendiente: false });

export function Formulario({ accion, children, className, id, aviso = true }: { accion: Accion; children: ReactNode; className?: string; id?: string; aviso?: boolean }) {
  const [resultado, ejecutar, pendiente] = useActionState(accion, null);
  const formulario = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (resultado?.ok && resultado.limpiar) formulario.current?.reset();
    if (resultado && !resultado.ok && resultado.errores) {
      const primero = Object.keys(resultado.errores)[0];
      const campo = formulario.current?.querySelector<HTMLElement>(`[name="${primero}"]`);
      campo?.focus({ preventScroll: false });
    }
  }, [resultado]);

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const emisor = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const datos = new FormData(e.currentTarget, emisor);
    startTransition(() => ejecutar(datos));
  }

  return (
    <Contexto.Provider value={{ resultado, pendiente }}>
      <form ref={formulario} id={id} className={className} onSubmit={enviar} aria-busy={pendiente || undefined} noValidate>
        {children}
        {aviso ? <Aviso /> : null}
      </form>
    </Contexto.Provider>
  );
}

export function Aviso() {
  const { resultado } = useContext(Contexto);
  return (
    <p className="aviso" role="status" aria-live="polite" data-tipo={resultado ? (resultado.ok ? 'ok' : 'error') : undefined}>
      {resultado?.mensaje ?? ''}
    </p>
  );
}

export function ErrorCampo({ nombre }: { nombre: string }) {
  const { resultado } = useContext(Contexto);
  const error = resultado?.errores?.[nombre];
  return error ? (
    <span className="campo__error" id={`error-${nombre}`}>
      {error}
    </span>
  ) : null;
}

export function Enviar({ children, nombre, valor, variante = 'lleno' }: { children: ReactNode; nombre?: string; valor?: string; variante?: 'lleno' | 'linea' }) {
  const { pendiente } = useContext(Contexto);
  return (
    <button type="submit" name={nombre} value={valor} className={`btn btn--${variante}`} disabled={pendiente}>
      {children}
    </button>
  );
}
