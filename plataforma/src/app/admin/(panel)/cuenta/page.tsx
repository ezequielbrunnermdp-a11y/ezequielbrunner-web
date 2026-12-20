import type { Metadata } from 'next';
import { cambiarClave, salir } from '@/app/admin/acciones';
import { Campo } from '@/componentes/admin/Campos';
import { Enviar, Formulario } from '@/componentes/admin/Formulario';
import { exigirAdmin } from '@/lib/admin/sesion';

export const metadata: Metadata = { title: 'Cuenta' };

export default async function Cuenta({ searchParams }: { searchParams: Promise<{ nueva?: string }> }) {
  const { email } = await exigirAdmin();
  const { nueva } = await searchParams;
  return (
    <div>
      <header className="pagina-panel__cabeza">
        <div>
          <p className="pagina-panel__rotulo">{email}</p>
          <h1>Cuenta</h1>
        </div>
      </header>
      {nueva ? (
        <p className="aviso" data-tipo="atencion" role="status">
          Elegí tu contraseña nueva.
        </p>
      ) : null}
      <Formulario accion={cambiarClave} className="formulario formulario--angosto">
        <Campo nombre="nueva" etiqueta="Contraseña nueva" tipo="password" autocompletar="new-password" ayuda="Al menos 12 caracteres. Podés usar una frase." />
        <Campo nombre="repetir" etiqueta="Repetila" tipo="password" autocompletar="new-password" />
        <div className="acciones">
          <Enviar>Cambiar contraseña</Enviar>
        </div>
      </Formulario>
      <form action={salir} className="formulario formulario--angosto">
        <button type="submit" className="btn btn--linea">
          Cerrar sesión en este dispositivo
        </button>
      </form>
    </div>
  );
}
