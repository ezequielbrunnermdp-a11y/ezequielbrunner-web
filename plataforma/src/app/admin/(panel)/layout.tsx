// Estructura del panel: verifica la sesión en el servidor antes de mostrar nada.
import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { salir } from '@/app/admin/acciones';
import NavegacionPanel from '@/componentes/admin/NavegacionPanel';
import SinConfigurar from '@/componentes/admin/SinConfigurar';
import { sesionAdmin } from '@/lib/admin/sesion';

export const dynamic = 'force-dynamic';

export default async function LayoutPanel({ children }: { children: ReactNode }) {
  const sesion = await sesionAdmin();
  if (sesion.estado === 'sin-configurar') return <SinConfigurar />;
  if (sesion.estado === 'sin-sesion') redirect('/admin/entrar');
  if (sesion.estado === 'sin-permiso') redirect('/admin/entrar?error=permiso');

  return (
    <div className="panel">
      <header className="panel__cabeza">
        <Link href="/admin" className="panel__marca">
          <span className="panel__punto" aria-hidden="true" />
          Panel
        </Link>
        <div className="panel__cuenta">
          <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn--texto">
            Ver el sitio
          </a>
          <form action={salir}>
            <button type="submit" className="btn btn--texto">
              Salir
            </button>
          </form>
        </div>
      </header>
      <NavegacionPanel />
      <main className="panel__contenido" id="contenido">
        {children}
      </main>
    </div>
  );
}
