// Función programada de Netlify: dos veces por día revisa las fuentes y deja las novedades en la
// bandeja «Sugerencias» del panel. No publica nada: solo guarda título, enlace, fecha y extracto.
// Necesita NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en las variables del sitio.
import type { Config } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';
import fuentesLocales from '../../content/fuentes.json';
import { buscarSugerencias } from '../../src/lib/sugerencias';

export default async function sugerencias() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !clave) {
    console.log('[sugerencias] Supabase no está configurado; no hay nada que hacer.');
    return new Response('sin configurar', { status: 200 });
  }
  const db = createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: filas } = await db.from('fuentes').select('nombre,url,activa').eq('activa', true);
  const fuentes = filas && filas.length ? filas : fuentesLocales.filter((f) => f.activa);
  const { sugerencias: nuevas, fallidas } = await buscarSugerencias(fuentes);
  if (nuevas.length) {
    const { error } = await db
      .from('sugerencias')
      .upsert(
        nuevas.map((s) => ({ fuente: s.fuente, titulo: s.titulo, url: s.url, extracto: s.extracto, publicada_en: s.publicadaEn })),
        { onConflict: 'url', ignoreDuplicates: true },
      );
    if (error) console.error('[sugerencias]', error.message);
  }
  // las sugerencias viejas que nadie usó se limpian a los 30 días
  await db.from('sugerencias').delete().eq('estado', 'nueva').lt('creada_en', new Date(Date.now() - 30 * 86_400_000).toISOString());
  console.log(`[sugerencias] ${nuevas.length} leídas; sin respuesta: ${fallidas.join(', ') || 'ninguna'}`);
  return new Response('ok', { status: 200 });
}

// 9:15 y 18:15 de Argentina (UTC−3)
export const config: Config = {
  schedule: '15 12,21 * * *',
};
