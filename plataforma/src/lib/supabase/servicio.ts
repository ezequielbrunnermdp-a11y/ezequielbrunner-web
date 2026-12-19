// Cliente con la clave de servicio: salta las políticas RLS. Solo en el servidor
// (función programada de noticias y registro de visitas). Nunca en el navegador.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export function clienteServicio(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !clave) return null;
  return createClient(url, clave, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
