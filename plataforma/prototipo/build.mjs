// Arma el prototipo navegable (para publicarlo como Artifact o abrirlo localmente):
//   node prototipo/build.mjs  →  prototipo/dist/{index.html, app.js, fonts/, img/}
// Todo queda local: Three.js, GSAP y Lenis van dentro de app.js; no depende de CDN.
import { build, transform } from 'esbuild';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, '..');
const dist = join(aqui, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'fonts'), { recursive: true });
mkdirSync(join(dist, 'img'), { recursive: true });

const r = await build({
  entryPoints: [join(aqui, 'app.ts')],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020', 'safari15'],
  outfile: join(dist, 'app.js'),
  loader: { '.json': 'json' },
  legalComments: 'none',
  metafile: true,
  logLevel: 'warning',
});

const css = await transform(readFileSync(join(raiz, 'src', 'estilos', 'sitio.css'), 'utf8'), { loader: 'css', minify: true });
const plantilla = readFileSync(join(aqui, 'plantilla.html'), 'utf8');
const pagina = plantilla.replace('/*ESTILOS*/', css.code);
writeFileSync(join(dist, 'index.html'), pagina);
// copia para probar en local con la misma envoltura que agrega Artifact al publicar
writeFileSync(
  join(dist, 'local.html'),
  `<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><style>:root{padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}body{margin:0}</style></head><body>${pagina}</body></html>`,
);

const fuentes = {
  'instrument-sans.woff2': '@fontsource-variable/instrument-sans/files/instrument-sans-latin-wdth-normal.woff2',
  'instrument-serif.woff2': '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2',
  'instrument-serif-italic.woff2': '@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2',
  'geist-mono.woff2': '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2',
};
for (const [destino, origen] of Object.entries(fuentes)) copyFileSync(join(raiz, 'node_modules', origen), join(dist, 'fonts', destino));
for (const f of readdirSync(join(raiz, 'public', 'fonts'))) copyFileSync(join(raiz, 'public', 'fonts', f), join(dist, 'fonts', f));
for (const f of readdirSync(join(raiz, 'public', 'img'))) copyFileSync(join(raiz, 'public', 'img', f), join(dist, 'img', f));

const bytes = Object.values(r.metafile.outputs)[0].bytes;
console.log(`prototipo listo: app.js ${(bytes / 1024).toFixed(0)} KB · css ${(css.code.length / 1024).toFixed(0)} KB · ${readdirSync(join(dist, 'img')).length} imágenes`);
