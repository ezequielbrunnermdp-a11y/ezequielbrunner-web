// Formas de destino para las partículas, en coordenadas del mundo 3D.
import { aleatorio } from './muestreo';

/** Nube amplia y profunda: el espacio digital de la portada. */
export function formaCampo(n: number, visW: number, visH: number, semilla = 5): Float32Array {
  const rnd = aleatorio(semilla);
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    p[i * 3] = (rnd() - 0.5) * visW * 1.7;
    p[i * 3 + 1] = (rnd() - 0.5) * visH * 1.6;
    p[i * 3 + 2] = 3 - Math.pow(rnd(), 0.8) * 16;
  }
  return p;
}

/** Esfera difusa y profunda: el caos inicial de la introducción. */
export function formaCaos(n: number, radio: number, semilla = 9): Float32Array {
  const rnd = aleatorio(semilla);
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1;
    const a = rnd() * Math.PI * 2;
    const r = radio * Math.cbrt(rnd()) * (0.5 + rnd() * 0.8);
    const s = Math.sqrt(1 - u * u);
    p[i * 3] = r * s * Math.cos(a) * 1.4;
    p[i * 3 + 1] = r * s * Math.sin(a);
    p[i * 3 + 2] = r * u * 1.2 - 2;
  }
  return p;
}

/** Lleva puntos en píxeles de la pantalla al plano z = 0 del mundo. */
export function delPlano(
  pts: Float32Array,
  W: number,
  H: number,
  visW: number,
  visH: number,
  profundidad = 0.12,
  semilla = 21,
): Float32Array {
  const n = pts.length / 2;
  const rnd = aleatorio(semilla);
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    p[i * 3] = (pts[i * 2] / W - 0.5) * visW;
    p[i * 3 + 1] = -(pts[i * 2 + 1] / H - 0.5) * visH;
    p[i * 3 + 2] = (rnd() - 0.5) * profundidad;
  }
  return p;
}

export interface Red {
  posiciones: Float32Array;
  /** extremos de cada conexión (6 valores por línea) */
  lineas: Float32Array;
  nodos: number;
  conexiones: number;
}

/**
 * Estructura neuronal abstracta: nodos sobre dos hemisferios, cada uno unido a sus vecinos
 * más cercanos, y partículas que se agrupan en los nodos y recorren las conexiones.
 */
export function formaNeuronal(n: number, radio: number, cantidadNodos = 240, semilla = 3): Red {
  const rnd = aleatorio(semilla);
  const nodos: number[] = [];
  for (let i = 0; i < cantidadNodos; i++) {
    const hemi = i % 2 === 0 ? -1 : 1;
    let x = 0, y = 0, z = 0, l = 2;
    while (l > 1 || l < 0.0001) {
      x = rnd() * 2 - 1;
      y = rnd() * 2 - 1;
      z = rnd() * 2 - 1;
      l = x * x + y * y + z * z;
    }
    const len = Math.sqrt(l);
    const s = 0.5 + 0.5 * Math.pow(len, 0.3); // más densidad cerca de la superficie, como una corteza
    nodos.push(hemi * 0.16 * radio + Math.abs(x / len) * hemi * s * radio * 0.78, (y / len) * s * radio * 0.74, (z / len) * s * radio * 0.92);
  }
  // cada nodo se une a sus tres vecinos más cercanos
  const pares = new Set<string>();
  const aristas: [number, number][] = [];
  for (let i = 0; i < cantidadNodos; i++) {
    const dist: [number, number][] = [];
    for (let j = 0; j < cantidadNodos; j++) {
      if (i === j) continue;
      const dx = nodos[i * 3] - nodos[j * 3], dy = nodos[i * 3 + 1] - nodos[j * 3 + 1], dz = nodos[i * 3 + 2] - nodos[j * 3 + 2];
      dist.push([dx * dx + dy * dy + dz * dz, j]);
    }
    dist.sort((a, b) => a[0] - b[0]);
    for (let k = 0; k < 3; k++) {
      const j = dist[k][1];
      const clave = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!pares.has(clave) && Math.sqrt(dist[k][0]) < radio * 0.6) {
        pares.add(clave);
        aristas.push([i, j]);
      }
    }
  }
  const lineas = new Float32Array(aristas.length * 6);
  aristas.forEach(([a, b], k) => {
    lineas.set(nodos.slice(a * 3, a * 3 + 3), k * 6);
    lineas.set(nodos.slice(b * 3, b * 3 + 3), k * 6 + 3);
  });
  const posiciones = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    if (rnd() < 0.34) {
      // grupos alrededor de cada nodo
      const k = Math.floor(rnd() * cantidadNodos);
      const r = radio * 0.05 * Math.pow(rnd(), 0.7);
      const a = rnd() * Math.PI * 2, u = rnd() * 2 - 1, s = Math.sqrt(1 - u * u);
      posiciones[i * 3] = nodos[k * 3] + r * s * Math.cos(a);
      posiciones[i * 3 + 1] = nodos[k * 3 + 1] + r * s * Math.sin(a);
      posiciones[i * 3 + 2] = nodos[k * 3 + 2] + r * u;
    } else {
      // a lo largo de una conexión
      const [a, b] = aristas[Math.floor(rnd() * aristas.length)];
      const t = rnd();
      const j = radio * 0.012;
      posiciones[i * 3] = nodos[a * 3] + (nodos[b * 3] - nodos[a * 3]) * t + (rnd() - 0.5) * j;
      posiciones[i * 3 + 1] = nodos[a * 3 + 1] + (nodos[b * 3 + 1] - nodos[a * 3 + 1]) * t + (rnd() - 0.5) * j;
      posiciones[i * 3 + 2] = nodos[a * 3 + 2] + (nodos[b * 3 + 2] - nodos[a * 3 + 2]) * t + (rnd() - 0.5) * j;
    }
  }
  return { posiciones, lineas, nodos: cantidadNodos, conexiones: aristas.length };
}
