// Genera los íconos y la imagen para redes a partir del monograma, las tipografías
// y el retrato reales del sitio. Se corre una sola vez (o cuando cambia la identidad):
//   node scripts/generar-iconos.mjs
// Produce: src/app/icon.svg, src/app/apple-icon.png, src/app/favicon.ico, public/og.png
import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ruta = (...p) => path.join(raiz, ...p);

// Mismos trazos que src/experience/monograma.ts (E invertida + B con trazo compartido).
const TRAZOS = ['M22 18H80A21 21 0 0 1 80 60', 'M32 60H84A21 21 0 0 1 84 102H22', 'M60 18V102'].join('');

const iconoSVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <rect width="128" height="128" rx="28" fill="#050505"/>
  <g transform="translate(64 64) scale(0.82) translate(-63.5 -60)">
    <path d="${TRAZOS}" fill="none" stroke="#F5F3EE" stroke-width="8.5" stroke-linejoin="miter"/>
  </g>
  <circle cx="101" cy="27" r="5" fill="#426BFF"/>
</svg>
`;

async function base64(archivo) {
  return (await readFile(ruta(archivo))).toString('base64');
}

async function main() {
  await writeFile(ruta('src/app/icon.svg'), iconoSVG);

  const fuentes = {
    condensada: await base64('public/fonts/instrument-sans-condensed-600.woff2'),
    sans: await base64('public/fonts/instrument-sans.woff2'),
    mono: await base64('public/fonts/geist-mono.woff2'),
    serifItalica: await base64('public/fonts/instrument-serif-italic.woff2'),
  };
  const retrato = await base64('public/img/retrato-recorte-697.webp');

  const estilos = `
    @font-face{font-family:Cond;src:url(data:font/woff2;base64,${fuentes.condensada}) format('woff2');font-weight:600}
    @font-face{font-family:Sans;src:url(data:font/woff2;base64,${fuentes.sans}) format('woff2');font-weight:100 900}
    @font-face{font-family:Mono;src:url(data:font/woff2;base64,${fuentes.mono}) format('woff2');font-weight:100 900}
    @font-face{font-family:SerifI;src:url(data:font/woff2;base64,${fuentes.serifItalica}) format('woff2');font-style:italic}
    *{margin:0;padding:0;box-sizing:border-box}
    html,body{background:#050505;color:#F5F3EE;overflow:hidden}`;

  const og = `<!doctype html><html><head><meta charset="utf-8"><style>${estilos}
    .lienzo{position:relative;width:1200px;height:630px;overflow:hidden;
      background:radial-gradient(ellipse 520px 460px at 930px 300px,rgba(66,107,255,.32),transparent 70%),#050505}
    .puntos{position:absolute;inset:0;background-image:radial-gradient(rgba(245,243,238,.22) 1px,transparent 1.4px);
      background-size:34px 34px;mask-image:linear-gradient(90deg,transparent 0,#000 40%,#000 70%,transparent)}
    .foto{position:absolute;right:-6px;bottom:0;height:566px;filter:grayscale(1) contrast(1.05);mask-image:linear-gradient(90deg,#000 80%,transparent)}
    .eb{position:absolute;left:64px;top:56px;width:46px;height:46px;color:#F5F3EE}
    .nombre{position:absolute;left:60px;top:150px;font-family:Cond;font-weight:600;line-height:.84;
      letter-spacing:-.01em;text-transform:uppercase}
    .nombre span{display:block;font-size:150px}
    .nombre .hueca{color:transparent;-webkit-text-stroke:1.6px #F5F3EE}
    .bajada{position:absolute;left:64px;top:430px;font-family:Sans;font-size:25px;color:#F5F3EE}
    .frase{position:absolute;left:64px;top:478px;font-family:SerifI;font-style:italic;font-size:34px;color:#A1A1AA}
    .pie{position:absolute;left:64px;bottom:44px;font-family:Mono;font-size:16px;letter-spacing:.08em;
      text-transform:uppercase;color:#A1A1AA}
    .pie b{color:#426BFF;font-weight:400}
  </style></head><body><div class="lienzo">
    <div class="puntos"></div>
    <img class="foto" src="data:image/webp;base64,${retrato}" alt="">
    <svg class="eb" viewBox="18 14 92 92"><path d="${TRAZOS}" fill="none" stroke="currentColor" stroke-width="6.5"/></svg>
    <div class="nombre"><span>Ezequiel</span><span class="hueca">Brunner</span></div>
    <p class="bajada">Gestión empresarial · Derecho · Inteligencia artificial</p>
    <p class="frase">Entender el presente. Anticipar el futuro.</p>
    <p class="pie"><b>●</b>&nbsp; Mar del Plata, Argentina &nbsp;·&nbsp; ezequielbrunner.com</p>
  </div></body></html>`;

  // a sangre = sin esquinas redondeadas (iOS aplica su propia máscara).
  const icono = (lado, aSangre) => `<!doctype html><html><head><meta charset="utf-8"><style>${estilos}
    html,body{background:transparent;width:${lado}px;height:${lado}px}
    svg{display:block;width:${lado}px;height:${lado}px}
  </style></head><body>${aSangre ? iconoSVG.replace('rx="28"', 'rx="0"') : iconoSVG}</body></html>`;

  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    await pagina.setContent(og, { waitUntil: 'load' });
    await pagina.evaluate(() => document.fonts.ready);
    await writeFile(ruta('public/og.png'), await pagina.screenshot({ type: 'png' }));

    // Los íconos se capturan con canal alfa (RGBA): el decodificador de .ico lo exige.
    await pagina.setViewportSize({ width: 180, height: 180 });
    await pagina.setContent(icono(180, true), { waitUntil: 'load' });
    await writeFile(ruta('src/app/apple-icon.png'), await pagina.screenshot({ type: 'png', omitBackground: true }));

    // favicon.ico con dos tamaños (16 y 32) empaquetados como PNG dentro del ICO.
    const tamaños = [32, 16];
    const pngs = [];
    for (const lado of tamaños) {
      await pagina.setViewportSize({ width: lado, height: lado });
      await pagina.setContent(icono(lado, false), { waitUntil: 'load' });
      pngs.push(await pagina.screenshot({ type: 'png', omitBackground: true }));
    }
    await writeFile(ruta('src/app/favicon.ico'), empaquetarICO(tamaños, pngs));
  } finally {
    await navegador.close();
  }
  console.log('Listo: src/app/icon.svg, src/app/apple-icon.png, src/app/favicon.ico, public/og.png');
}

/** Arma un .ico con imágenes PNG embebidas (formato admitido por todos los navegadores actuales). */
function empaquetarICO(lados, pngs) {
  const cabecera = Buffer.alloc(6 + 16 * pngs.length);
  cabecera.writeUInt16LE(0, 0);
  cabecera.writeUInt16LE(1, 2);
  cabecera.writeUInt16LE(pngs.length, 4);
  let desplazamiento = cabecera.length;
  pngs.forEach((png, i) => {
    const base = 6 + 16 * i;
    cabecera.writeUInt8(lados[i] % 256, base);
    cabecera.writeUInt8(lados[i] % 256, base + 1);
    cabecera.writeUInt8(0, base + 2);
    cabecera.writeUInt8(0, base + 3);
    cabecera.writeUInt16LE(1, base + 4);
    cabecera.writeUInt16LE(32, base + 6);
    cabecera.writeUInt32LE(png.length, base + 8);
    cabecera.writeUInt32LE(desplazamiento, base + 12);
    desplazamiento += png.length;
  });
  return Buffer.concat([cabecera, ...pngs]);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
