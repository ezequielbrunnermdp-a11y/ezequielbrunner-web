import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SITIO_URL } from '@/lib/config';
import '@/estilos/base.css';
import { clasesFuentes } from './fuentes';
import { IMAGEN_SITIO } from '@/lib/compartir';

export const DESCRIPCION =
  'Ezequiel Brunner: inteligencia artificial, gestión y pensamiento jurídico. Gerente de operaciones gastronómicas, desarrollador de herramientas de IA y estudiante de Abogacía en Mar del Plata, con doctrina publicada en SAIJ.';

export const metadata: Metadata = {
  metadataBase: new URL(SITIO_URL),
  title: { default: 'Ezequiel Brunner · Inteligencia artificial, gestión y pensamiento jurídico', template: '%s · Ezequiel Brunner' },
  description: DESCRIPCION,
  applicationName: 'Ezequiel Brunner',
  authors: [{ name: 'Ezequiel Brunner', url: SITIO_URL }],
  creator: 'Ezequiel Brunner',
  publisher: 'Ezequiel Brunner',
  keywords: ['Ezequiel Brunner', 'Germán Ezequiel Brunner', 'inteligencia artificial', 'derecho e inteligencia artificial', 'transparencia algorítmica', 'gestión gastronómica', 'Mar del Plata', 'doctrina SAIJ'],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'es_AR',
    url: SITIO_URL,
    siteName: 'Ezequiel Brunner',
    title: 'Ezequiel Brunner',
    description: DESCRIPCION,
    images: [IMAGEN_SITIO],
  },
  twitter: { card: 'summary_large_image', title: 'Ezequiel Brunner', description: DESCRIPCION, images: [IMAGEN_SITIO.url] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  formatDetection: { telephone: false, email: false, address: false },
  appleWebApp: { title: 'Brunner', statusBarStyle: 'black-translucent' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0b0b0c' },
    { media: '(prefers-color-scheme: light)', color: '#f3f0e8' },
  ],
};

// antes de pintar: avisa al CSS que hay JavaScript (las animaciones de entrada dependen de eso)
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
