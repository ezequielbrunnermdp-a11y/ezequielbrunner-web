// Muestreo de formas: dibuja texto o el monograma en un lienzo oculto y toma
// puntos de su superficie. Devuelve coordenadas en píxeles (x, y intercalados).

import { dibujarMonograma } from './monograma';

export const FUENTE_DISPLAY = '"Instrument Sans Condensed", "Instrument Sans Variable", "Helvetica Neue", Arial, sans-serif';

/** Generador pseudoaleatorio determinista (mulberry32). */
export function aleatorio(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Dibuja con `dibujar` en un lienzo de w × h y devuelve n puntos sobre lo pintado.
 * `paso` define la grilla de búsqueda; los puntos reciben un pequeño desvío para no verse en filas.
 */
export function puntosDeDibujo(
  w: number,
  h: number,
  dibujar: (ctx: CanvasRenderingContext2D) => void,
  n: number,
  paso = 2,
  semilla = 7,
): Float32Array {
  const escala = Math.min(1, 900 / Math.max(w, h)); // muestrear en baja resolución alcanza
  const cw = Math.max(2, Math.round(w * escala));
  const ch = Math.max(2, Math.round(h * escala));
  const lienzo = document.createElement('canvas');
  lienzo.width = cw;
  lienzo.height = ch;
  const ctx = lienzo.getContext('2d', { willReadFrequently: true })!;
  ctx.scale(escala, escala);
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#fff';
  dibujar(ctx);
  const datos = ctx.getImageData(0, 0, cw, ch).data;
  const candidatos: number[] = [];
  const p = Math.max(1, Math.round(paso * escala));
  for (let y = 0; y < ch; y += p) {
    for (let x = 0; x < cw; x += p) {
      if (datos[(y * cw + x) * 4 + 3] > 110) candidatos.push(x, y);
    }
  }
  const rnd = aleatorio(semilla);
  const salida = new Float32Array(n * 2);
  const total = candidatos.length / 2;
  if (total === 0) return salida;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(rnd() * total) * 2;
    salida[i * 2] = (candidatos[k] + (rnd() - 0.5) * p) / escala;
    salida[i * 2 + 1] = (candidatos[k + 1] + (rnd() - 0.5) * p) / escala;
  }
  return salida;
}

export function puntosMonograma(w: number, h: number, alto: number, n: number): Float32Array {
  return puntosDeDibujo(w, h, (ctx) => dibujarMonograma(ctx, w / 2, h / 2, alto, 7.5), n, 2, 11);
}

/** Nombre en dos renglones, centrado, con el ancho máximo indicado. */
export function puntosNombre(w: number, h: number, renglones: string[], anchoMax: number, n: number): Float32Array {
  return puntosDeDibujo(
    w,
    h,
    (ctx) => {
      const prueba = 100;
      ctx.font = `600 ${prueba}px ${FUENTE_DISPLAY}`;
      const mayor = Math.max(...renglones.map((r) => ctx.measureText(r).width));
      const tam = Math.min((prueba * anchoMax) / mayor, h / (renglones.length * 1.05));
      ctx.font = `600 ${tam}px ${FUENTE_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const alto = tam * 0.92;
      renglones.forEach((r, i) => ctx.fillText(r, w / 2, h / 2 + (i - (renglones.length - 1) / 2) * alto));
    },
    n,
    2,
    13,
  );
}

/**
 * Puntos con la forma exacta de elementos de texto de la página (por ejemplo, el nombre de la
 * portada), para que las partículas aterricen sobre las letras reales antes de mostrarlas.
 */
export function puntosDeElementos(elementos: HTMLElement[], w: number, h: number, n: number): Float32Array {
  return puntosDeDibujo(
    w,
    h,
    (ctx) => {
      for (const el of elementos) {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const tam = parseFloat(cs.fontSize);
        const estiramiento = cs.fontStretch && cs.fontStretch !== '100%' && cs.fontStretch !== 'normal' ? 'condensed ' : '';
        ctx.font = `${cs.fontWeight} ${estiramiento}${tam}px ${FUENTE_DISPLAY}`;
        const conLetras = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
        if ('letterSpacing' in conLetras) conLetras.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
        const m = ctx.measureText(el.textContent || '');
        const asc = m.fontBoundingBoxAscent ?? tam * 0.92;
        const desc = m.fontBoundingBoxDescent ?? tam * 0.22;
        const lineHeight = parseFloat(cs.lineHeight) || r.height;
        const base = r.top + (lineHeight - (asc + desc)) / 2 + asc;
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';
        ctx.fillText(el.textContent || '', r.left, base);
      }
    },
    n,
    2,
    17,
  );
}
