import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SITIO_URL } from '@/lib/config';
import { perfil } from '@/lib/contenido';
import '@/estilos/sitio.css';
import { clasesFuentes } from './fuentes';

export const IMAGEN_SITIO = {
  url: '/opengraph-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Ezequiel Brunner',
  type: 'image/jpeg',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITIO_URL),
  title: { default: 'Ezequiel Brunner', template: '%s · Ezequiel Brunner' },
  description: perfil.descripcion,
  applicationName: 'Ezequiel Brunner',
  authors: [{ name: 'Ezequiel Brunner', url: SITIO_URL }],
  creator: 'Ezequiel Brunner',
  keywords: ['Ezequiel Brunner', 'Germán Ezequiel Brunner', 'derecho e inteligencia artificial', 'transparencia algorítmica', 'doctrina SAIJ', 'gestión gastronómica', 'Mar del Plata'],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'profile',
    locale: 'es_AR',
    url: SITIO_URL,
    siteName: 'Ezequiel Brunner',
    title: 'Ezequiel Brunner',
    description: perfil.descripcion,
    images: [IMAGEN_SITIO],
  },
  twitter: { card: 'summary_large_image', title: 'Ezequiel Brunner', description: perfil.descripcion, images: [IMAGEN_SITIO.url] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  formatDetection: { telephone: false, email: false, address: false },
  appleWebApp: { title: 'Brunner', statusBarStyle: 'black-translucent' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0a0a0b',
  colorScheme: 'light',
};

// antes de pintar: avisa al CSS que hay JavaScript (las apariciones suaves dependen de eso)
const PREPARAR = `document.documentElement.classList.add('js')`;

export default function LayoutRaiz({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR" className={clasesFuentes} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREPARAR }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
