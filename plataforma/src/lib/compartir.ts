// Imágenes para compartir (Open Graph / X). Se declaran explícitas en cada página porque un
// «openGraph» propio reemplaza por completo al del diseño general, imagen incluida.

export const IMAGEN_SITIO = {
  url: '/opengraph-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Ezequiel Brunner · Inteligencia artificial, gestión y pensamiento jurídico',
  type: 'image/jpeg',
};

export function imagenNota(slug: string, titulo: string) {
  return { url: `/novedades-ia/${slug}/imagen.png`, width: 1200, height: 630, alt: titulo, type: 'image/png' };
}
