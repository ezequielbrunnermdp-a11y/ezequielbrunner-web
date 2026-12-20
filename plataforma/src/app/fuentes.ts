// Tipografías del sitio, servidas desde el mismo dominio (sin Google Fonts).
import localFont from 'next/font/local';

export const geist = localFont({
  src: '../fuentes/geist.woff2',
  weight: '100 900',
  style: 'normal',
  variable: '--fuente-sans',
  display: 'swap',
  fallback: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
});

export const newsreader = localFont({
  src: '../fuentes/newsreader.woff2',
  weight: '200 800',
  style: 'normal',
  variable: '--fuente-serif',
  display: 'swap',
  fallback: ['Georgia', 'Times New Roman', 'serif'],
});

// la cursiva se descarga solo en las páginas que la usan
export const newsreaderItalica = localFont({
  src: '../fuentes/newsreader-italica.woff2',
  weight: '200 800',
  style: 'italic',
  variable: '--fuente-serif-i',
  display: 'swap',
  preload: false,
  fallback: ['Georgia', 'Times New Roman', 'serif'],
});

export const geistMono = localFont({
  src: '../fuentes/geist-mono.woff2',
  weight: '100 900',
  style: 'normal',
  variable: '--fuente-mono',
  display: 'swap',
  preload: false,
  fallback: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
});

export const clasesFuentes = [geist.variable, newsreader.variable, newsreaderItalica.variable, geistMono.variable].join(' ');
