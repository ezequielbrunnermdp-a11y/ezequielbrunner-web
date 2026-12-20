import type { MetadataRoute } from 'next';
import { SITIO_URL } from '@/lib/config';

export default function sitemap(): MetadataRoute.Sitemap {
  const paginas: [string, MetadataRoute.Sitemap[number]['changeFrequency'], number][] = [
    ['/', 'weekly', 1],
    ['/publicaciones', 'monthly', 0.9],
    ['/experiencia', 'monthly', 0.8],
    ['/actualidad', 'daily', 0.7],
    ['/trabaja-con-nosotros', 'daily', 0.7],
    ['/privacidad', 'yearly', 0.1],
  ];
  return paginas.map(([ruta, changeFrequency, priority]) => ({ url: `${SITIO_URL}${ruta}`, changeFrequency, priority }));
}
