// Imagen para compartir cada nota (WhatsApp, LinkedIn, X), en /novedades-ia/<nota>/imagen.png: el título real sobre papel marfil y,
// a la derecha, la pieza de metal de la serie del sitio. Diseño plano para que pese poco
// (WhatsApp no muestra vistas previas de imágenes pesadas).
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { obtenerArticulo, obtenerArticulos, obtenerCategorias } from '@/lib/contenido';
import { etiquetaTipo, nombreCategoria, portadaDe } from '@/lib/novedades';

export const revalidate = 300;
export const dynamicParams = true;

const size = { width: 1200, height: 630 };

export async function generateStaticParams() {
  return (await obtenerArticulos()).map((a) => ({ slug: a.slug }));
}

const og = (archivo: string) => readFile(join(process.cwd(), 'src/og', archivo));
const fuentes = Promise.all([og('newsreader-400.ttf'), og('geist-500.ttf'), og('geist-mono-400.ttf')]);

function tamanoTitulo(t: string): number {
  if (t.length <= 48) return 70;
  if (t.length <= 80) return 60;
  if (t.length <= 120) return 52;
  return 44;
}

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [a, categorias, [serif, sans, mono]] = await Promise.all([obtenerArticulo(slug), obtenerCategorias(), fuentes]);
  const titulo = a?.titulo ?? 'Novedades IA';
  const rotulo = a ? `Novedades IA · ${nombreCategoria(a.categoria, categorias)} · ${etiquetaTipo(a)}` : 'Novedades IA';
  const numero = a ? portadaDe(a).src.match(/estudio-(\d{2})/)?.[1] ?? '01' : '01';
  const pieza = await og(`estudio-${numero}.jpg`);
  const fondo = `data:image/jpeg;base64,${pieza.toString('base64')}`;
  const recortado = titulo.length > 150 ? `${titulo.slice(0, 147).replace(/\s+\S*$/, '')}…` : titulo;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#f3f0e8', color: '#121214' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 56px 56px 72px' }}>
          <div style={{ display: 'flex', fontFamily: 'Geist Mono', fontSize: 19, letterSpacing: 1.5, textTransform: 'uppercase', color: '#6e6e75' }}>{rotulo}</div>
          <div style={{ display: 'flex', fontFamily: 'Newsreader', fontSize: tamanoTitulo(recortado), lineHeight: 1.08, letterSpacing: -1, maxWidth: 680 }}>{recortado}</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1.5px solid #121214', paddingTop: 22 }}>
            <div style={{ display: 'flex', fontFamily: 'Geist', fontSize: 26, letterSpacing: -0.4 }}>Ezequiel Brunner</div>
            <div style={{ display: 'flex', fontFamily: 'Geist Mono', fontSize: 18, letterSpacing: 1, color: '#6e6e75' }}>EZEQUIELBRUNNER.COM</div>
          </div>
        </div>
        <div style={{ width: 400, height: '100%', display: 'flex', background: '#0b0b0c', overflow: 'hidden' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={fondo} alt="" width={416} height={630} style={{ objectFit: 'cover', marginLeft: -8 }} />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Newsreader', data: serif, weight: 400, style: 'normal' },
        { name: 'Geist', data: sans, weight: 500, style: 'normal' },
        { name: 'Geist Mono', data: mono, weight: 400, style: 'normal' },
      ],
      headers: { 'cache-control': 'public, max-age=3600, stale-while-revalidate=86400' },
    },
  );
}
