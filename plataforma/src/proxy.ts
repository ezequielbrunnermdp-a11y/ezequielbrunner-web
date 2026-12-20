// Proxy de Next.js (antes «middleware»): renueva la sesión del panel y manda a la pantalla de
// acceso a quien entra a /admin sin haber iniciado sesión. No toca el sitio público.
// La verificación de permisos completa está en cada página y acción (src/lib/admin/sesion.ts).
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // sin Supabase el panel muestra la pantalla «configuración pendiente»
  if (!url || !clave) return NextResponse.next();

  let respuesta = NextResponse.next({ request });
  const db = createServerClient(url, clave, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(aGuardar) {
        aGuardar.forEach(({ name, value }) => request.cookies.set(name, value));
        respuesta = NextResponse.next({ request });
        aGuardar.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await db.auth.getUser();

  const ruta = request.nextUrl.pathname;
  const libre = ruta === '/admin/entrar' || ruta.startsWith('/auth/');
  if (!user && !libre) {
    const destino = request.nextUrl.clone();
    destino.pathname = '/admin/entrar';
    destino.search = '';
    if (ruta !== '/admin') destino.searchParams.set('siguiente', ruta);
    const redireccion = NextResponse.redirect(destino);
    respuesta.cookies.getAll().forEach((c) => redireccion.cookies.set(c));
    return redireccion;
  }
  return respuesta;
}

export const config = {
  matcher: ['/admin/:path*', '/auth/:path*'],
};
