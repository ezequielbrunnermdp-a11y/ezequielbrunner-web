import type { Metadata, Viewport } from 'next';
import { preload } from 'react-dom';
import type { ReactNode } from 'react';
import { SITIO_URL } from '@/lib/config';
import './globals.css';

const DESCRIPCION =
  'Ezequiel Brunner (Germán Ezequiel Brunner), de Mar del Plata: gestión empresarial y operaciones gastronómicas, estudiante de Abogacía en la Universidad Kennedy, doctrina y publicaciones sobre derecho e inteligencia artificial.';

export const metadata: Metadata = {
  metadataBase: new URL(SITIO_URL),
  title: { default: 'Ezequiel Brunner · Gestión empresarial, derecho e inteligencia artificial', template: '%s · Ezequiel Brunner' },
  description: DESCRIPCION,
  applicationName: 'Ezequiel Brunner',
  authors: [{ name: 'Ezequiel Brunner', url: SITIO_URL }],
  creator: 'Ezequiel Brunner',
  keywords: ['Ezequiel Brunner', 'Germán Ezequiel Brunner', 'Ezequiel Brunner Mar del Plata', 'Ezequiel Brunner derecho', 'Ezequiel Brunner publicaciones', 'Ezequiel Brunner doctrina', 'Ezequiel Brunner gastronomía', 'Ezequiel Brunner inteligencia artificial'],
  openGraph: {
    type: 'website',
    locale: 'es_AR',
    url: SITIO_URL,
    siteName: 'Ezequiel Brunner',
    title: 'Ezequiel Brunner',
    description: DESCRIPCION,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Ezequiel Brunner · Mar del Plata, Argentina' }],
  },
  twitter: { card: 'summary_large_image', title: 'Ezequiel Brunner', description: DESCRIPCION, images: ['/og.png'] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#050505',
  colorScheme: 'dark',
};

// Antes de pintar: marca que hay JavaScript y, en la portada, prepara la intro (una vez por
// sesión y nunca con "reducir movimiento"). Si algo falla, a los 7 s se muestra todo igual.
const PREPARAR = `(function(){var d=document.documentElement;d.classList.add('js');try{if(location.pathname==='/'&&sessionStorage.getItem('eb:intro-vista')!=='1'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('intro');setTimeout(function(){d.classList.remove('intro')},7000)}}catch(e){}})();`;

export default function LayoutRaiz({ children }: { children: ReactNode }) {
  preload('/fonts/instrument-sans-condensed-600.woff2', { as: 'font', type: 'font/woff2', crossOrigin: '' });
  preload('/fonts/instrument-sans.woff2', { as: 'font', type: 'font/woff2', crossOrigin: '' });
  return (
    <html lang="es-AR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREPARAR }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
