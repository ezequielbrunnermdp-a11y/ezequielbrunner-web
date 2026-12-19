// Configuración leída de variables de entorno. Nada de esto es secreto salvo lo que
// se lee solo en el servidor (SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY).

export const SITIO_URL = (process.env.NEXT_PUBLIC_SITIO_URL || 'https://ezequielbrunner.com').replace(/\/+$/, '');

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
/** clave pública (anon o publishable): solo permite lo que las políticas RLS dejan */
export const SUPABASE_CLAVE_PUBLICA = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export function supabaseConfigurado(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_CLAVE_PUBLICA);
}

/** correos que pueden entrar al panel (además deben estar en la tabla administradores) */
export function correosAdministradores(): string[] {
  return (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);
}

export const BUCKET_MEDIOS = 'medios';

/** cada cuánto se regeneran las páginas públicas (segundos) */
export const REVALIDAR = 300;
