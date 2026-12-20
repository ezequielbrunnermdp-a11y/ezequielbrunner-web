import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import FormularioEntrar from '@/componentes/admin/FormularioEntrar';
import SinConfigurar from '@/componentes/admin/SinConfigurar';
import { sesionAdmin } from '@/lib/admin/sesion';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Entrar' };

const ERRORES: Record<string, string> = {
  permiso: 'Esa cuenta no tiene permiso para usar el panel.',
  enlace: 'El enlace venció o ya se usó. Pedí uno nuevo.',
};

export default async function Entrar({ searchParams }: { searchParams: Promise<{ siguiente?: string; error?: string }> }) {
  const sesion = await sesionAdmin();
  if (sesion.estado === 'sin-configurar') return <SinConfigurar />;
  if (sesion.estado === 'ok') redirect('/admin');
  const { siguiente, error } = await searchParams;
  return (
    <main className="acceso">
      <div className="acceso__caja">
        <p className="acceso__rotulo">Ezequiel Brunner · Panel</p>
        <h1>Entrar</h1>
        {error && ERRORES[error] ? (
          <p className="aviso" data-tipo="error" role="alert">
            {ERRORES[error]}
          </p>
        ) : null}
        <FormularioEntrar siguiente={siguiente && siguiente.startsWith('/admin') ? siguiente : '/admin'} />
      </div>
    </main>
  );
}
