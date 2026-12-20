// Destino de los enlaces que manda Supabase por correo (acceso sin contraseña y recuperación).
// Acepta los dos formatos: ?code=… (flujo PKCE, mismo navegador) y ?token_hash=…&type=…
// (plantilla de correo recomendada en docs/SUPABASE.md: funciona aunque el correo se abra en otra app).
import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { supabaseConfigurado } from '@/lib/config';
import { clienteServidor } from '@/lib/supabase/servidor';

export const dynamic = 'force-dynamic';

const TIPOS: EmailOtpType[] = ['email', 'magiclink', 'recovery', 'invite', 'signup', 'email_change'];

/** solo destinos internos del panel: nunca a otro sitio */
function destinoSeguro(v: string | null): string {
  return v && /^\/admin(\/[\w\-/]*)?$/.test(v) ? v : '/admin';
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  if (!supabaseConfigurado()) return NextResponse.redirect(new URL('/admin', url.origin));

  const codigo = url.searchParams.get('code');
  const tokenHash = url.searchParams.get('token_hash');
  const tipo = url.searchParams.get('type') as EmailOtpType | null;
  const siguiente = destinoSeguro(url.searchParams.get('siguiente'));

  const db = await clienteServidor();
  let fallo = true;
  if (codigo) {
    const { error } = await db.auth.exchangeCodeForSession(codigo);
    fallo = Boolean(error);
  } else if (tokenHash && tipo && TIPOS.includes(tipo)) {
    const { error } = await db.auth.verifyOtp({ type: tipo, token_hash: tokenHash });
    fallo = Boolean(error);
  }

  if (fallo) return NextResponse.redirect(new URL('/admin/entrar?error=enlace', url.origin));
  const destino = tipo === 'recovery' ? '/admin/cuenta?nueva=1' : siguiente;
  return NextResponse.redirect(new URL(destino, url.origin));
}
