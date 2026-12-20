// Quién está usando el panel. Cada página y cada acción del panel lo verifica en el servidor;
// el proxy solo redirige a quien no inició sesión. La última palabra la tienen las políticas
// RLS de la base: aunque algo fallara acá, una cuenta que no es administradora no puede cambiar nada.
import { redirect } from 'next/navigation';
import { correosAdministradores, supabaseConfigurado } from '@/lib/config';
import { clienteServidor } from '@/lib/supabase/servidor';

type Cliente = Awaited<ReturnType<typeof clienteServidor>>;

export type Sesion =
  | { estado: 'sin-configurar' }
  | { estado: 'sin-sesion' }
  | { estado: 'sin-permiso'; email: string }
  | { estado: 'ok'; email: string; db: Cliente };

export async function sesionAdmin(): Promise<Sesion> {
  if (!supabaseConfigurado()) return { estado: 'sin-configurar' };
  const db = await clienteServidor();
  const {
    data: { user },
  } = await db.auth.getUser();
  const email = user?.email?.toLowerCase();
  if (!email) return { estado: 'sin-sesion' };
  // ADMIN_EMAILS es un filtro adicional opcional; la tabla «administradores» es obligatoria
  const lista = correosAdministradores();
  if (lista.length && !lista.includes(email)) return { estado: 'sin-permiso', email };
  const { data: esAdmin, error } = await db.rpc('es_admin');
  if (error || esAdmin !== true) return { estado: 'sin-permiso', email };
  return { estado: 'ok', email, db };
}

/** Para páginas y acciones: devuelve la sesión o manda a la pantalla de acceso. */
export async function exigirAdmin(): Promise<{ email: string; db: Cliente }> {
  const s = await sesionAdmin();
  if (s.estado === 'ok') return s;
  if (s.estado === 'sin-permiso') redirect('/admin/entrar?error=permiso');
  redirect('/admin/entrar');
}
