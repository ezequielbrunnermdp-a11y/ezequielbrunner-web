// Prepara las fotos reales del sitio: blanco y negro, AVIF + WebP, varios anchos.
// Uso (desde plataforma/): npm run imagenes
// Fuentes (no se publican): ../tools/imagenes/fuente/. Salida: public/img/.
// Solo se convierte a blanco y negro, se ajusta el contraste y se cambia el tamaño: no se retocan rasgos.
import { mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const fuente = path.resolve(aqui, '../../tools/imagenes/fuente');
const salida = path.resolve(aqui, '../public/img');

const FOTOS = [
  // retrato recortado (con transparencia): la portada lo apoya sobre negro
  { origen: 'retrato-recorte-bn.webp', nombre: 'retrato', anchos: [480, 720, 1040], recortar: null },
  // equipo de barras en Bendu Arena (Puerto de Palos)
  { origen: 'equipo.webp', nombre: 'equipo', anchos: [640, 1080, 1600], realzar: true },
  // operación en un evento (Puerto de Palos)
  { origen: 'operacion.webp', nombre: 'operacion', anchos: [640, 1080, 1600], realzar: true },
  // El Cóndor Coffee Shop (foto de su sitio oficial)
  { origen: 'condor-mostrador.jpg', nombre: 'condor', anchos: [640, 1080, 1600] },
];

await mkdir(salida, { recursive: true });
for (const f of await readdir(salida)) await rm(path.join(salida, f), { recursive: true });

for (const foto of FOTOS) {
  const base = sharp(path.join(fuente, foto.origen));
  const { width } = await base.metadata();
  for (const ancho of foto.anchos) {
    let im = sharp(path.join(fuente, foto.origen)).grayscale();
    if (foto.realzar) im = im.normalise({ lower: 0.5, upper: 99.6 }).linear(1.04, -4);
    im = im.resize({ width: ancho, kernel: 'lanczos3', withoutEnlargement: false });
    // al ampliar más allá del original, un enfoque suave compensa la pérdida de nitidez
    if (ancho > width) im = im.sharpen({ sigma: 0.8, m1: 0.6, m2: 1.2 });
    const buf = await im.toBuffer();
    await sharp(buf).avif({ quality: 58, effort: 7 }).toFile(path.join(salida, `${foto.nombre}-${ancho}.avif`));
    await sharp(buf).webp({ quality: 80, effort: 6, alphaQuality: 90 }).toFile(path.join(salida, `${foto.nombre}-${ancho}.webp`));
  }
}
const lista = (await readdir(salida)).sort();
console.log(lista.length, 'archivos:', lista.join(' '));
