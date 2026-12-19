// Calidad adaptativa: cuántas partículas, qué resolución y si hay movimiento,
// según el equipo. Pensado para que un iPhone se vea igual de bien y no gaste batería.

export type Nivel = 'alto' | 'medio' | 'bajo';

export interface Calidad {
  nivel: Nivel;
  webgl: boolean;
  /** el sistema pide reducir el movimiento */
  reducido: boolean;
  /** pantalla táctil sin cursor */
  tactil: boolean;
  /** relación de píxeles máxima para el lienzo 3D */
  dpr: number;
  /** partículas del escenario principal */
  particulas: number;
  /** partículas del pie (lienzo 2D) */
  particulasPie: number;
  /** cuadros por segundo máximos */
  fps: number;
}

interface NavegadorExtendido extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

export function hayWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function detectarCalidad(forzar?: Partial<Calidad>): Calidad {
  const nav = navigator as NavegadorExtendido;
  const mm = (q: string) => (typeof matchMedia === 'function' ? matchMedia(q).matches : false);
  const reducido = mm('(prefers-reduced-motion: reduce)');
  const tactil = mm('(hover: none), (pointer: coarse)');
  const memoria = nav.deviceMemory ?? 8;
  const nucleos = nav.hardwareConcurrency ?? 8;
  const ahorro = !!nav.connection?.saveData;

  let nivel: Nivel = 'alto';
  if (tactil || memoria <= 4 || nucleos <= 4) nivel = 'medio';
  if (ahorro || memoria <= 2 || (tactil && nucleos <= 2)) nivel = 'bajo';

  const base: Calidad = {
    nivel,
    webgl: hayWebGL(),
    reducido,
    tactil,
    dpr: Math.min(globalThis.devicePixelRatio || 1, nivel === 'alto' ? 1.75 : nivel === 'medio' ? 1.5 : 1.25),
    particulas: nivel === 'alto' ? 9000 : nivel === 'medio' ? 5600 : 3000,
    particulasPie: nivel === 'alto' ? 2200 : nivel === 'medio' ? 1400 : 900,
    fps: nivel === 'bajo' ? 30 : 60,
  };
  return { ...base, ...forzar };
}
