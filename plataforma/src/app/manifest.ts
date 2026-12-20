import type { MetadataRoute } from 'next';
import { perfil } from '@/lib/contenido';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Ezequiel Brunner',
    short_name: 'Brunner',
    description: perfil.descripcion,
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0a0b',
    theme_color: '#0a0a0b',
    lang: 'es-AR',
    icons: [
      { src: '/icon.png', type: 'image/png', sizes: '512x512' },
      { src: '/apple-icon.png', type: 'image/png', sizes: '180x180' },
    ],
  };
}
