import type { NextConfig } from 'next';

const produccion = process.env.NODE_ENV === 'production';

// Política de contenido: solo código propio. Las imágenes de Actualidad IA se muestran desde cada medio (https).
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src 'none'",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  'upgrade-insecure-requests',
].join('; ');

const seguridad = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  ...(produccion ? [{ key: 'Content-Security-Policy', value: csp }] : []),
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // las fotos ya salen optimizadas (AVIF y WebP en varios tamaños) de scripts/imagenes.mjs
  images: { unoptimized: true },
  async headers() {
    return [
      { source: '/:ruta*', headers: seguridad },
      { source: '/img/:archivo*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }] },
    ];
  },
  async redirects() {
    // direcciones de versiones anteriores del sitio que conviene conservar
    const r = (source: string, destination: string) => ({ source, destination, permanent: true });
    return [
      r('/index.html', '/'),
      r('/ezequiel-brunner', '/'),
      r('/sobre-mi', '/#sobre-mi'),
      r('/sobre-mi.html', '/#sobre-mi'),
      r('/contacto', '/#contacto'),
      r('/gastronomia', '/experiencia'),
      r('/gastronomia.html', '/experiencia'),
      r('/trayectoria', '/experiencia'),
      r('/trayectoria.html', '/experiencia'),
      r('/automatizacion', '/experiencia#tecnologia'),
      r('/inteligencia-artificial', '/publicaciones'),
      r('/inteligencia-artificial.html', '/publicaciones'),
      r('/publicaciones.html', '/publicaciones'),
      r('/publicaciones/:slug', '/publicaciones'),
      r('/prensa', '/publicaciones#prensa'),
      r('/medios', '/publicaciones#prensa'),
      r('/article', '/publicaciones'),
      r('/article.html', '/publicaciones'),
      r('/articulo', '/publicaciones'),
      r('/articulo.html', '/publicaciones'),
      r('/novedades-ia', '/actualidad'),
      r('/novedades-ia/rss.xml', '/actualidad'),
      r('/novedades-ia/categoria/:slug', '/actualidad'),
      r('/novedades-ia/:slug/imagen.png', '/opengraph-image.jpg'),
      // las notas de Novedades IA eran columnas propias: viven en sus medios y se listan en Publicaciones
      r('/novedades-ia/:slug', '/publicaciones'),
      r('/actualidad/:slug', '/actualidad'),
      r('/news-data.js', '/actualidad'),
      r('/og.png', '/opengraph-image.jpg'),
      r('/assets/og/:archivo*', '/opengraph-image.jpg'),
      r('/assets/ezequiel-brunner-perfil.webp', '/img/retrato-720.webp'),
      r('/assets/profile.jpeg', '/img/retrato-720.webp'),
      r('/assets/img/retrato-697.webp', '/img/retrato-720.webp'),
      r('/img/retrato-bn-697.webp', '/img/retrato-720.webp'),
      r('/img/retrato-bn-480.webp', '/img/retrato-480.webp'),
      r('/img/retrato-recorte-697.webp', '/img/retrato-720.webp'),
      r('/img/retrato-recorte-480.webp', '/img/retrato-480.webp'),
      r('/img/equipo-bn-1080.webp', '/img/equipo-1080.webp'),
      r('/img/equipo-bn-640.webp', '/img/equipo-640.webp'),
      r('/img/operacion-bn-1080.webp', '/img/operacion-1080.webp'),
      r('/img/operacion-bn-640.webp', '/img/operacion-640.webp'),
    ];
  },
};

export default config;
