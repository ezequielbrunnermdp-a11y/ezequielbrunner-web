// Registro anónimo de visitas: ruta, sitio de procedencia (solo el dominio), país aproximado
// y tipo de dispositivo. Sin IP, sin cookies. Sin Supabase configurado no hace nada.
import { clienteServicio } from '@/lib/supabase/servicio';
import { dispositivoDe, dominioDe } from '@/lib/visitas';

export const dynamic = 'force-dynamic';

const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|telegram/i;

function paisDe(req: Request): string | null {
  // Netlify manda la ubicación aproximada en x-nf-geo (JSON en base64); otros servicios, en x-country
  const geo = req.headers.get('x-nf-geo');
  if (geo) {
    try {
      const datos = JSON.parse(Buffer.from(geo, 'base64').toString('utf8'));
      if (datos?.country?.code) return String(datos.country.code).slice(0, 2);
    } catch {
      /* formato desconocido */
    }
  }
  const pais = req.headers.get('x-country') || req.headers.get('cf-ipcountry');
  return pais ? pais.slice(0, 2).toUpperCase() : null;
}

export async function POST(req: Request) {
  const db = clienteServicio();
  if (!db) return new Response(null, { status: 204 });
  const ua = req.headers.get('user-agent') ?? '';
  if (BOTS.test(ua)) return new Response(null, { status: 204 });
  let datos: { ruta?: unknown; referente?: unknown };
  try {
    datos = await req.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  const ruta = typeof datos.ruta === 'string' ? datos.ruta.slice(0, 200) : '';
  if (!ruta.startsWith('/') || ruta.startsWith('/admin') || ruta.startsWith('/api')) return new Response(null, { status: 204 });
  const { error } = await db.from('visitas').insert({ ruta, referente: dominioDe(datos.referente), pais: paisDe(req), dispositivo: dispositivoDe(ua) });
  if (error) console.error('[visita]', error.message);
  return new Response(null, { status: 204 });
}
