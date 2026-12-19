import type { NextConfig } from 'next';

const produccion = process.env.NODE_ENV === 'production';

// Política de contenido: solo scripts propios; videos únicamente de YouTube (sin cookies) y
// Vimeo; datos del panel solo hacia Supabase.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
  'frame-src https://www.youtube-nocookie.com https://player.vimeo.com',
  "media-src 'self' https:",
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
  // las imágenes ya salen optimizadas (WebP en varios tamaños) de scripts/
  images: { unoptimized: true },
  // las fotos y los PDF del panel suben directo al almacenamiento; las acciones solo reciben texto
  experimental: {
    serverActions: { bodySizeLimit: '2mb' },
  },
  // fuentes e imágenes que usan las imágenes para compartir generadas en el servidor
  outputFileTracingIncludes: {
    '/novedades-ia/**/*': ['./src/og/**/*'],
  },
  async headers() {
    return [
      { source: '/:ruta*', headers: seguridad },
      {
        source: '/admin/:ruta*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'Cache-Control', value: 'private, no-store' },
        ],
      },
      { source: '/auth/:ruta*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
      { source: '/img/:archivo*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }] },
    ];
  },
  async redirects() {
    // direcciones del sitio anterior (ezequielbrunner.com hasta 2026) que conviene conservar
    const r = (source: string, destination: string) => ({ source, destination, permanent: true });
    return [
      r('/index.html', '/'),
      r('/gastronomia', '/sobre-mi#gastronomia'),
      r('/gastronomia.html', '/sobre-mi#gastronomia'),
      r('/inteligencia-artificial', '/sobre-mi#tecnologia'),
      r('/inteligencia-artificial.html', '/sobre-mi#tecnologia'),
      r('/automatizacion', '/sobre-mi#tecnologia'),
      r('/trayectoria', '/sobre-mi#cronologia'),
      r('/trayectoria.html', '/sobre-mi#cronologia'),
      r('/publicaciones', '/sobre-mi#publicaciones'),
      r('/publicaciones.html', '/sobre-mi#publicaciones'),
      r('/prensa', '/sobre-mi#menciones'),
      r('/medios', '/sobre-mi#menciones'),
      r('/sobre-mi.html', '/sobre-mi'),
      r('/ezequiel-brunner', '/sobre-mi'),
      r('/contacto', '/sobre-mi#hoy'),
      r('/actualidad', '/novedades-ia'),
      r('/actualidad/:slug', '/novedades-ia'),
      r('/article', '/novedades-ia'),
      r('/article.html', '/novedades-ia'),
      r('/articulo', '/novedades-ia'),
      r('/articulo.html', '/novedades-ia'),
      r('/news-data.js', '/novedades-ia'),
      r('/assets/ezequiel-brunner-perfil.webp', '/img/retrato-bn-697.webp'),
      r('/assets/profile.jpeg', '/img/retrato-bn-697.webp'),
      r('/assets/img/retrato-697.webp', '/img/retrato-bn-697.webp'),
      r('/assets/og/:archivo*', '/opengraph-image.jpg'),
    ];
  },
};

export default config;
