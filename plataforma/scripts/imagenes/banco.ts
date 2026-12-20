// Banco de pruebas de la escultura para generar imágenes fijas (pósters, estudios, íconos y
// la imagen para compartir). Lo usa scripts/generar-imagenes.mjs con un navegador sin pantalla.
import { MotorEscultura, type Calidad } from '../../src/escultura/motor';

type Especificacion = {
  s?: number;
  px?: number;
  py?: number;
  t?: number;
  i?: number;
  calidad?: Calidad;
  encuadre?: { x: number; y: number; radio: number };
};

declare global {
  interface Window {
    __listo?: boolean;
    __error?: string;
    exportar: (anchos: number[], formato: string, calidad: number, recorte?: { x: number; y: number; w: number; h: number }) => string[];
  }
}

const spec: Especificacion = JSON.parse(decodeURIComponent(location.hash.slice(1) || '%7B%7D'));
const lienzo = document.getElementById('c') as HTMLCanvasElement;

(async () => {
  try {
    await document.fonts.load("600 160px 'Geist'");
    const motor = new MotorEscultura(lienzo, {
      calidad: spec.calidad ?? 'alta',
      fuente: "'Geist'",
      conservarCuadro: true,
      encuadreFijo: spec.encuadre,
    });
    // la textura del nombre se carga sola; se espera a que esté
    await new Promise((r) => setTimeout(r, 700));
    motor.fotograma({ scroll: spec.s ?? 0, punteroX: spec.px ?? 0, punteroY: spec.py ?? 0, intro: spec.i ?? 1 }, spec.t ?? 6);
    (motor as unknown as { gl: WebGL2RenderingContext }).gl.finish();
    window.__listo = true;
  } catch (e) {
    window.__error = String(e);
  }
})();

window.exportar = (anchos, formato, calidad, recorte) => {
  const r = recorte ?? { x: 0, y: 0, w: lienzo.width, h: lienzo.height };
  return anchos.map((ancho) => {
    const alto = Math.round((ancho * r.h) / r.w);
    const c = document.createElement('canvas');
    c.width = ancho;
    c.height = alto;
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(lienzo, r.x, r.y, r.w, r.h, 0, 0, ancho, alto);
    return c.toDataURL(formato, calidad);
  });
};
