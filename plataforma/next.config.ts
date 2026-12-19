import type { NextConfig } from 'next';

// Encabezados de seguridad para todo el sitio. El panel, además, no se puede incrustar
// ni indexar.
const seguridad = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // las imágenes ya salen optimizadas (WebP en varios tamaños) de scripts/preparar-imagenes.py
  images: { unoptimized: true },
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
      {
        source: '/fonts/:archivo*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/img/:archivo*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }],
      },
    ];
  },
  async redirects() {
    // direcciones del sitio anterior que conviene conservar
    return [
      { source: '/publicaciones.html', destination: '/publicaciones', permanent: true },
      { source: '/sobre-mi', destination: '/ezequiel-brunner', permanent: true },
      { source: '/trayectoria', destination: '/ezequiel-brunner#trayectoria', permanent: false },
      { source: '/prensa', destination: '/ezequiel-brunner#prensa', permanent: false },
    ];
  },
};

export default config;
