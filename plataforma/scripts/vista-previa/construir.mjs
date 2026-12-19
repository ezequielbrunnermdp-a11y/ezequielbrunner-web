// Arma una vista previa estática del sitio en dist-vista-previa/: index.html, app.js, app.css,
// las tipografías y las imágenes. Sirve para mostrar el diseño sin servidor ni base de datos
// (por ejemplo, como página publicada desde Claude). Uso: npm run vista-previa
import { build } from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '../..');
const salida = path.join(raiz, 'dist-vista-previa');

// lo que en Next.js resuelve el servidor se reemplaza por equivalentes de navegador
const reemplazos = {
  'next/link': path.join(aqui, 'enlace.tsx'),
  'next/navigation': path.join(aqui, 'navegacion.ts'),
};

const vistaPrevia = {
  name: 'vista-previa',
  setup(b) {
    b.onResolve({ filter: /^next\/(link|navigation)$/ }, (a) => ({ path: reemplazos[a.path] }));
    // sin Supabase: el contenido sale de content/*.json, igual que en el sitio sin configurar
    b.onResolve({ filter: /supabase\/publico$/ }, () => ({ path: 'sin-base', namespace: 'vacio' }));
    b.onLoad({ filter: /.*/, namespace: 'vacio' }, () => ({ contents: 'export const clientePublico = () => null;', loader: 'ts' }));
    // las imágenes viven en /img del dominio; acá van al lado de la página (img/…)
    b.onLoad({ filter: /[\\/](src|content)[\\/].*\.(tsx?|json)$/ }, async (a) => {
      const texto = await readFile(a.path, 'utf8');
      const ext = path.extname(a.path).slice(1);
      return { contents: texto.replace(/(^|[\s"'`(,])\/img\//g, '$1img/'), loader: ext === 'json' ? 'json' : ext };
    });
  },
};

await rm(salida, { recursive: true, force: true });
await mkdir(salida, { recursive: true });

await build({
  entryPoints: { app: path.join(aqui, 'app.tsx') },
  outdir: salida,
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020', 'safari15'],
  jsx: 'automatic',
  legalComments: 'none',
  alias: { '@contenido': path.join(raiz, 'content'), '@': path.join(raiz, 'src') },
  define: {
    'process.env.NODE_ENV': '"production"',
    'process.env.NEXT_PUBLIC_SITIO_URL': '""',
    'process.env.NEXT_PUBLIC_SUPABASE_URL': '""',
    'process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY': '""',
    'process.env.ADMIN_EMAILS': '""',
  },
  plugins: [vistaPrevia],
  logLevel: 'warning',
});

await cp(path.join(raiz, 'public/img'), path.join(salida, 'img'), { recursive: true });
await mkdir(path.join(salida, 'fuentes'));
for (const f of ['geist.woff2', 'geist-mono.woff2', 'newsreader.woff2', 'newsreader-italica.woff2']) {
  await cp(path.join(raiz, 'src/fuentes', f), path.join(salida, 'fuentes', f));
}
// index.html es solo el contenido (la página publicada lo envuelve en un documento);
// local.html es el documento completo, para abrirlo con cualquier servidor estático
const contenido = await readFile(path.join(aqui, 'plantilla.html'), 'utf8');
await writeFile(path.join(salida, 'index.html'), contenido);
await writeFile(
  path.join(salida, 'local.html'),
  `<!doctype html>\n<html lang="es-AR">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n</head>\n<body>\n${contenido}</body>\n</html>\n`,
);

console.log(`Vista previa lista en ${path.relative(process.cwd(), salida) || '.'}/: abrí local.html con un servidor estático (por ejemplo: npx serve dist-vista-previa).`);
