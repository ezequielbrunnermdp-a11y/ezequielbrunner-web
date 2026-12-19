// Cliente con la sesión de quien navega (cookies). Se usa en el panel y en las acciones
// del servidor: las políticas RLS deciden qué puede leer o cambiar.
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { SUPABASE_CLAVE_PUBLICA, SUPABASE_URL } from '../config';

export async function clienteServidor() {
  const almacen = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_CLAVE_PUBLICA, {
    cookies: {
      getAll() {
        return almacen.getAll();
      },
      setAll(aGuardar) {
        try {
          aGuardar.forEach(({ name, value, options }) => almacen.set(name, value, options));
        } catch {
          // desde un componente del servidor no se pueden escribir cookies; el proxy las renueva
        }
      },
    },
  });
}
