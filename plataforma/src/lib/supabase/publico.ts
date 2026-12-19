// Cliente de solo lectura para las páginas públicas. No usa cookies, así las páginas
// se pueden generar estáticas y regenerar cada pocos minutos (ISR).
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLAVE_PUBLICA, SUPABASE_URL, supabaseConfigurado } from '../config';

let cliente: SupabaseClient | null = null;

export function clientePublico(): SupabaseClient | null {
  if (!supabaseConfigurado()) return null;
  cliente ??= createClient(SUPABASE_URL, SUPABASE_CLAVE_PUBLICA, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return cliente;
}
