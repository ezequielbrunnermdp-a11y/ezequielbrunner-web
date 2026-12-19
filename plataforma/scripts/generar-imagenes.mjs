// Genera las imágenes del sitio a partir de la escultura real (el mismo shader de la portada):
//   public/img/portada/poster-*.webp   póster para equipos sin WebGL o con «reducir movimiento»
//   public/img/estudios/estudio-*.webp portadas de las notas que no tienen foto propia
//   src/og/estudio-*.jpg               recortes para las imágenes de compartir de cada nota
//   src/app/opengraph-image.jpg        imagen para compartir el sitio (WhatsApp, LinkedIn, X)
//   src/app/apple-icon.png, favicon.ico, icon.svg
//
// Uso: npm run imagenes   (necesita Playwright con Chromium; usa WebGL por software)
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = join(raiz, 'node_modules/.cache/imagenes');
await mkdir(tmp, { recursive: true });

await build({
  entryPoints: [join(raiz, 'scripts/imagenes/banco.ts')],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  outfile: join(tmp, 'banco.js'),
  logLevel: 'warning',
});
await writeFile(
  join(tmp, 'index.html'),
  `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Geist';src:url(/fuentes/geist.woff2) format('woff2');font-weight:100 900}
@font-face{font-family:'Newsreader';src:url(/fuentes/newsreader.woff2) format('woff2');font-weight:200 800}
@font-face{font-family:'Geist Mono';src:url(/fuentes/geist-mono.woff2) format('woff2');font-weight:100 900}
html,body{margin:0;height:100%;background:#0b0b0c;overflow:hidden}
canvas{position:fixed;inset:0;width:100vw;height:100vh;display:block}
</style></head><body><canvas id="c"></canvas><script src="/banco.js"></script></body></html>`,
);

const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const servidor = createServer(async (req, res) => {
  const ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const archivo = ruta.startsWith('/fuentes/') ? join(raiz, 'src', ruta) : join(tmp, ruta === '/' ? 'index.html' : ruta);
  try {
    const datos = await readFile(archivo);
    res.writeHead(200, { 'Content-Type': tipos[extname(archivo)] ?? 'application/octet-stream' });
    res.end(datos);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${servidor.address().port}/`;

const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function renderizar(ancho, alto, spec, dpr = 1) {
  const pagina = await navegador.newPage({ viewport: { width: ancho, height: alto }, deviceScaleFactor: dpr });
  await pagina.goto(`${base}#${encodeURIComponent(JSON.stringify(spec))}`);
  await pagina.waitForFunction(() => window.__listo || window.__error, null, { timeout: 180000 });
  const error = await pagina.evaluate(() => window.__error);
  if (error) throw new Error(error);
  return pagina;
}

const guardarDataUrl = async (ruta, dataUrl) => {
  await mkdir(dirname(ruta), { recursive: true });
  await writeFile(ruta, Buffer.from(dataUrl.split(',')[1], 'base64'));
};

const solo = process.argv[2]; // opcional: posters | estudios | iconos | og

// ------------------------------------------------------------ pósters de la portada
if (!solo || solo === 'posters') {
  for (const [nombre, w, h] of [['poster-horizontal', 1920, 1080], ['poster-vertical', 1080, 2160]]) {
    const p = await renderizar(w, h, { s: 0, px: 0.12, py: -0.05, t: 6, i: 1 });
    const [url] = await p.evaluate(([w]) => window.exportar([w], 'image/webp', 0.84), [w]);
    await guardarDataUrl(join(raiz, `public/img/portada/${nombre}.webp`), url);
    await p.close();
    console.log('póster', nombre);
  }
}

// ------------------------------------------------------------ estudios en metal (portadas)
// cada uno: otro momento de la transformación, otra luz y otro encuadre
const ESTUDIOS = [
  { s: 0.0, t: 4.0, px: 0.3, py: 0.1, encuadre: { x: 0, y: 0.03, radio: 0.21 } },
  { s: 0.0, t: 23.0, px: -0.6, py: 0.3, encuadre: { x: 0.18, y: -0.12, radio: 0.62 } },
  { s: 0.35, t: 9.0, px: 0.5, py: -0.2, encuadre: { x: 0, y: 0.02, radio: 0.31 } },
  { s: 0.0, t: 31.0, px: 0.8, py: -0.4, encuadre: { x: -0.22, y: 0.06, radio: 0.78 } },
  { s: 1.0, t: 14.0, px: -0.3, py: 0.2, encuadre: { x: 0, y: 0.0, radio: 0.28 } },
  { s: 0.55, t: 18.0, px: -0.8, py: 0.0, encuadre: { x: 0.12, y: 0.0, radio: 0.42 } },
  { s: 0.15, t: 41.0, px: 0.2, py: 0.6, encuadre: { x: 0, y: 0.02, radio: 0.33 } },
  { s: 0.0, t: 52.0, px: -0.2, py: -0.6, encuadre: { x: 0.25, y: -0.2, radio: 0.95 } },
  { s: 0.8, t: 7.0, px: 0.7, py: 0.4, encuadre: { x: 0, y: 0.0, radio: 0.3 } },
  { s: 0.25, t: 63.0, px: 0.0, py: 0.0, encuadre: { x: -0.1, y: 0.04, radio: 0.5 } },
  { s: 1.0, t: 27.0, px: 0.6, py: -0.3, encuadre: { x: -0.2, y: 0.1, radio: 0.7 } },
  { s: 0.45, t: 36.0, px: -0.5, py: 0.5, encuadre: { x: 0, y: 0.02, radio: 0.34 } },
];

if (!solo || solo === 'estudios') {
  for (let i = 0; i < ESTUDIOS.length; i++) {
    const id = String(i + 1).padStart(2, '0');
    const p = await renderizar(1600, 1000, { ...ESTUDIOS[i], i: 1 });
    const [grande, chica] = await p.evaluate(() => window.exportar([1600, 800], 'image/webp', 0.84));
    await guardarDataUrl(join(raiz, `public/img/estudios/estudio-${id}-1600.webp`), grande);
    await guardarDataUrl(join(raiz, `public/img/estudios/estudio-${id}-800.webp`), chica);
    // recorte vertical para la imagen de compartir de cada nota (a la derecha del texto)
    const [og] = await p.evaluate(() => window.exportar([520], 'image/jpeg', 0.86, { x: 1600 / 2 - 660 / 2, y: 0, w: 660, h: 1000 }));
    await guardarDataUrl(join(raiz, `src/og/estudio-${id}.jpg`), og);
    await p.close();
    console.log('estudio', id);
  }
}

// ------------------------------------------------------------ imagen para compartir el sitio
if (!solo || solo === 'og') {
  const p = await renderizar(1200, 630, { s: 0, px: 0.15, py: -0.05, t: 6, i: 1, encuadre: { x: 0.36, y: 0.02, radio: 0.34 } }, 1);
  await p.evaluate(async () => {
    const capa = document.createElement('div');
    capa.innerHTML = `
      <div style="position:fixed;left:64px;top:56px;font:450 15px 'Geist Mono';letter-spacing:.08em;text-transform:uppercase;color:#7d7d84">ezequielbrunner.com</div>
      <div style="position:fixed;left:60px;bottom:118px;font:500 104px/0.86 'Geist';letter-spacing:-0.048em;text-transform:uppercase;background:linear-gradient(102deg,#a3a3aa 0%,#d9d8d3 28%,#fbfaf6 50%,#d4d3ce 70%,#9c9ca3 100%);-webkit-background-clip:text;color:transparent">Ezequiel<br>Brunner</div>
      <div style="position:fixed;left:64px;bottom:62px;font:400 25px 'Geist';letter-spacing:-0.012em;color:#b9b9bf">Inteligencia artificial, gestión y pensamiento jurídico.</div>`;
    document.body.appendChild(capa);
    await document.fonts.ready;
  });
  await p.screenshot({ path: join(raiz, 'src/app/opengraph-image.jpg'), type: 'jpeg', quality: 88 });
  await writeFile(join(raiz, 'src/app/opengraph-image.alt.txt'), 'Ezequiel Brunner · Inteligencia artificial, gestión y pensamiento jurídico');
  await p.close();
  console.log('imagen para compartir');
}

// ------------------------------------------------------------ íconos
function empaquetarICO(pngs) {
  const cabecera = Buffer.alloc(6);
  cabecera.writeUInt16LE(0, 0);
  cabecera.writeUInt16LE(1, 2);
  cabecera.writeUInt16LE(pngs.length, 4);
  const entradas = [];
  let desplazamiento = 6 + 16 * pngs.length;
  for (const { tam, datos } of pngs) {
    const e = Buffer.alloc(16);
    e.writeUInt8(tam >= 256 ? 0 : tam, 0);
    e.writeUInt8(tam >= 256 ? 0 : tam, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(datos.length, 8);
    e.writeUInt32LE(desplazamiento, 12);
    desplazamiento += datos.length;
    entradas.push(e);
  }
  return Buffer.concat([cabecera, ...entradas, ...pngs.map((p) => p.datos)]);
}

if (!solo || solo === 'iconos') {
  // ícono vectorial: un anillo de titanio sobre carbón (se lee a 16 px)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f5f1"/><stop offset=".45" stop-color="#8e8e95"/><stop offset=".7" stop-color="#d6d6da"/><stop offset="1" stop-color="#6f6f76"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="#0b0b0c"/><circle cx="32" cy="32" r="15.5" fill="none" stroke="url(#t)" stroke-width="7"/></svg>`;
  await writeFile(join(raiz, 'src/app/icon.svg'), svg);
  // ícono de la pantalla de inicio (iPhone): la escultura real, centrada
  const p = await renderizar(360, 360, { s: 0, px: 0.2, py: -0.1, t: 6, i: 1, encuadre: { x: 0, y: 0.03, radio: 0.21 } });
  const [apple] = await p.evaluate(() => window.exportar([180], 'image/png', 1));
  await guardarDataUrl(join(raiz, 'src/app/apple-icon.png'), apple);
  await p.close();
  // favicon.ico a partir del SVG (PNG con transparencia)
  const q = await navegador.newPage({ viewport: { width: 64, height: 64 } });
  const pngs = [];
  for (const tam of [16, 32, 48]) {
    await q.setViewportSize({ width: tam, height: tam });
    await q.setContent(`<html style="background:transparent"><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${tam}" height="${tam}" `)}</body></html>`);
    pngs.push({ tam, datos: await q.screenshot({ omitBackground: true, type: 'png' }) });
  }
  await writeFile(join(raiz, 'src/app/favicon.ico'), empaquetarICO(pngs));
  await q.close();
  console.log('íconos');
}

await navegador.close();
servidor.close();
