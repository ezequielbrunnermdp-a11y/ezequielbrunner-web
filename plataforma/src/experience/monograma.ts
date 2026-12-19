// Monograma EB: una E invertida y una B que comparten el mismo trazo vertical.
// Los brazos de la E salen hacia la izquierda y los arcos de la B hacia la derecha.
// Se usa como SVG en la interfaz y como forma de destino de las partículas.

export const MONOGRAMA_VIEWBOX = '0 0 120 120';

/** Trazos del monograma, en un cuadro de 120 × 120. */
export const MONOGRAMA_TRAZOS = [
  'M22 18H80A21 21 0 0 1 80 60', // brazo superior de la E y arco superior de la B
  'M32 60H84A21 21 0 0 1 84 102H22', // brazo medio, arco inferior y brazo inferior
  'M60 18V102', // el trazo compartido
];

export function monogramaSVG(clase = 'eb', grosor = 6.5, titulo = 'Ezequiel Brunner'): string {
  const d = MONOGRAMA_TRAZOS.join('');
  return `<svg class="${clase}" viewBox="${MONOGRAMA_VIEWBOX}" role="img" aria-label="${titulo}" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="${grosor}" stroke-linejoin="miter" stroke-linecap="butt"/></svg>`;
}

/** Dibuja el monograma en un contexto 2D, centrado en (cx, cy) con un alto dado. */
export function dibujarMonograma(ctx: CanvasRenderingContext2D, cx: number, cy: number, alto: number, grosor = 7) {
  const s = alto / 84; // el monograma ocupa de y=18 a y=102
  ctx.save();
  ctx.translate(cx - 53 * s, cy - 60 * s);
  ctx.scale(s, s);
  ctx.lineWidth = grosor;
  ctx.lineJoin = 'miter';
  ctx.lineCap = 'butt';
  for (const d of MONOGRAMA_TRAZOS) ctx.stroke(new Path2D(d));
  ctx.restore();
}
