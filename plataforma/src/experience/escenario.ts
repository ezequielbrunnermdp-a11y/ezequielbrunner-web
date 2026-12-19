// El escenario 3D: un solo lienzo WebGL de pantalla completa con miles de partículas
// que cambian de forma (caos, monograma, nombre, campo, red neuronal, polvo).
// Un solo contexto WebGL para todo el sitio: menos memoria y nada de saltos entre secciones.

import * as THREE from 'three';
import type { Calidad } from './calidad';
import { delPlano, formaCampo, formaCaos, formaNeuronal, type Red } from './formas';
import { puntosDeElementos, puntosMonograma, puntosNombre } from './muestreo';

export type Modo = 'intro' | 'campo' | 'neuronal' | 'polvo' | 'oculto';

const VERT = /* glsl */ `
attribute vec3 aDesde;
attribute vec3 aHacia;
attribute float aSemilla;
uniform float uMezcla, uEscalonado, uVuelo, uTiempo, uRuido, uTam, uDpr, uFuerza, uRadio, uExpansion, uDensidad;
uniform vec3 uPuntero;
varying float vAlfa;
varying float vSemilla;
float avance(float m, float s) {
  float x = clamp(m * (1.0 + uEscalonado) - s * uEscalonado, 0.0, 1.0);
  return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
}
void main() {
  float m = avance(uMezcla, aSemilla);
  vec3 p = mix(aDesde, aHacia, m);
  float arco = sin(m * 3.14159265);
  p.z += arco * (aSemilla - 0.5) * uVuelo;
  p.xy += arco * vec2(sin(aSemilla * 91.0), cos(aSemilla * 57.0)) * uVuelo * 0.22;
  float t = uTiempo * 0.32;
  p += vec3(
    sin(t + aSemilla * 43.0 + p.y * 0.55),
    cos(t * 1.21 + aSemilla * 31.0 + p.x * 0.48),
    sin(t * 0.83 + aSemilla * 19.0 + p.x * 0.3)
  ) * uRuido;
  p *= 1.0 + uExpansion * (0.3 + aSemilla * 0.9);
  vec4 mundo = modelMatrix * vec4(p, 1.0);
  vec2 d = mundo.xy - uPuntero.xy;
  float dist = length(d);
  float f = uFuerza * (1.0 - smoothstep(0.0, uRadio, dist));
  mundo.xy += (d / max(dist, 0.0001)) * f;
  mundo.z += f * 0.6;
  vec4 mv = viewMatrix * mundo;
  gl_Position = projectionMatrix * mv;
  float visible = step(aSemilla, uDensidad);
  gl_PointSize = uTam * (0.55 + aSemilla * 0.95) * uDpr * (10.0 / max(0.5, -mv.z)) * visible;
  vAlfa = visible * clamp(1.15 - (-mv.z - 6.0) / 22.0, 0.12, 1.0) * (0.62 + f * 0.7);
  vSemilla = aSemilla;
}`;

const FRAG = /* glsl */ `
uniform vec3 uColorA, uColorB;
uniform float uOpacidad, uProporcionB;
varying float vAlfa;
varying float vSemilla;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float a = pow(1.0 - smoothstep(0.0, 0.5, d), 1.6);
  vec3 col = mix(uColorA, uColorB, step(1.0 - uProporcionB, fract(vSemilla * 7.13)));
  gl_FragColor = vec4(col, a * vAlfa * uOpacidad);
}`;

const VERT_LINEA = /* glsl */ `
attribute float aT;
attribute float aFase;
attribute float aVel;
varying float vT;
varying float vFase;
varying float vVel;
uniform float uExpansion;
void main() {
  vT = aT; vFase = aFase; vVel = aVel;
  vec3 p = position * (1.0 + uExpansion * 0.75);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const FRAG_LINEA = /* glsl */ `
uniform float uTiempo, uOpacidad;
uniform vec3 uColorBase, uColorPulso;
varying float vT;
varying float vFase;
varying float vVel;
void main() {
  float pos = fract(uTiempo * vVel + vFase);
  float pulso = 1.0 - smoothstep(0.0, 0.08, abs(vT - pos));
  vec3 col = mix(uColorBase, uColorPulso, pulso);
  gl_FragColor = vec4(col, (0.13 + pulso * 0.95) * uOpacidad);
}`;

const COLORES = {
  marfil: new THREE.Color('#F5F3EE'),
  azul: new THREE.Color('#426BFF'),
  plata: new THREE.Color('#A1A1AA'),
};

type Ajustes = {
  opacidad: number;
  ruido: number;
  densidad: number;
  tam: number;
  fuerza: number;
  proporcionB: number;
  lineas: number;
  expansion: number;
};

const AJUSTES: Record<Exclude<Modo, 'oculto'>, Ajustes> = {
  intro: { opacidad: 1, ruido: 0.02, densidad: 1, tam: 3.6, fuerza: 0.55, proporcionB: 0.16, lineas: 0, expansion: 0 },
  campo: { opacidad: 0.95, ruido: 0.16, densidad: 1, tam: 3.2, fuerza: 0.9, proporcionB: 0.22, lineas: 0, expansion: 0 },
  neuronal: { opacidad: 1, ruido: 0.025, densidad: 1, tam: 3.5, fuerza: 0.45, proporcionB: 0.38, lineas: 1, expansion: 0 },
  polvo: { opacidad: 0.6, ruido: 0.2, densidad: 0.42, tam: 2.8, fuerza: 0.6, proporcionB: 0, lineas: 0, expansion: 0 },
};

export class Escenario {
  readonly n: number;
  readonly calidad: Calidad;
  readonly lienzo: HTMLCanvasElement;
  red: Red | null = null;
  modo: Modo = 'campo';
  /** se llama en cada cuadro (por ejemplo, para leer el desplazamiento) */
  alCuadro: ((t: number) => void) | null = null;

  private renderer: THREE.WebGLRenderer;
  private escena = new THREE.Scene();
  private camara: THREE.PerspectiveCamera;
  private grupo = new THREE.Group();
  private geo = new THREE.BufferGeometry();
  private mat: THREE.ShaderMaterial;
  private lineas: THREE.LineSegments | null = null;
  private matLineas: THREE.ShaderMaterial;
  private desde: Float32Array;
  private hacia: Float32Array;
  private semillas: Float32Array;
  private mezclaInicio = 0;
  private mezclaDur = 0;
  private alTerminar: (() => void) | null = null;
  private t0 = performance.now();
  private tiempo = 0;
  private ultimo = 0;
  private raf = 0;
  private corriendo = false;
  private W = 1;
  private H = 1;
  visW = 1;
  visH = 1;
  private objetivo: Ajustes = { ...AJUSTES.campo };
  private puntero = { x: 0, y: 9999, tx: 0, ty: 9999, nx: 0, ny: 0 };
  private rot = { x: 0, y: 0, vx: 0, vy: 0.0009, arrastrando: false, px: 0, py: 0 };
  private cache = new Map<string, Float32Array>();
  private desplazamiento = { x: 0, y: 0 };
  private oyentes = new AbortController();

  constructor(lienzo: HTMLCanvasElement, calidad: Calidad) {
    this.lienzo = lienzo;
    this.calidad = calidad;
    this.n = calidad.particulas;
    this.renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(calidad.dpr);
    this.renderer.setClearColor(0x000000, 0);
    this.camara = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    this.camara.position.set(0, 0, 12);

    this.desde = new Float32Array(this.n * 3);
    this.hacia = new Float32Array(this.n * 3);
    this.semillas = new Float32Array(this.n);
    for (let i = 0; i < this.n; i++) this.semillas[i] = Math.random();
    this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.n * 3), 3));
    this.geo.setAttribute('aDesde', new THREE.BufferAttribute(this.desde, 3));
    this.geo.setAttribute('aHacia', new THREE.BufferAttribute(this.hacia, 3));
    this.geo.setAttribute('aSemilla', new THREE.BufferAttribute(this.semillas, 1));
    this.geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);

    this.mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMezcla: { value: 1 },
        uEscalonado: { value: 0.6 },
        uVuelo: { value: 1.5 },
        uTiempo: { value: 0 },
        uRuido: { value: 0.16 },
        uTam: { value: 2.4 },
        uDpr: { value: calidad.dpr },
        uFuerza: { value: 0 },
        uRadio: { value: 1.6 },
        uExpansion: { value: 0 },
        uDensidad: { value: 1 },
        uPuntero: { value: new THREE.Vector3(0, 99, 0) },
        uColorA: { value: COLORES.marfil },
        uColorB: { value: COLORES.azul },
        uOpacidad: { value: 0 },
        uProporcionB: { value: 0.2 },
      },
    });
    const puntos = new THREE.Points(this.geo, this.mat);
    puntos.frustumCulled = false;
    this.grupo.add(puntos);
    this.escena.add(this.grupo);

    this.matLineas = new THREE.ShaderMaterial({
      vertexShader: VERT_LINEA,
      fragmentShader: FRAG_LINEA,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTiempo: { value: 0 },
        uOpacidad: { value: 0 },
        uExpansion: { value: 0 },
        uColorBase: { value: COLORES.plata },
        uColorPulso: { value: COLORES.azul },
      },
    });

    this.medir();
    this.escucharPuntero();
    document.addEventListener('visibilitychange', () => (document.hidden ? this.detener() : this.iniciar()), { signal: this.oyentes.signal });
  }

  /** Libera la GPU y quita los oyentes (al salir de la parte pública del sitio). */
  destruir() {
    this.detener();
    this.oyentes.abort();
    this.lineas?.geometry.dispose();
    this.geo.dispose();
    this.mat.dispose();
    this.matLineas.dispose();
    this.renderer.dispose();
  }

  // ------------------------------------------------------------------ tamaño y mundo
  medir() {
    this.W = window.innerWidth;
    this.H = window.innerHeight;
    this.renderer.setSize(this.W, this.H, false);
    this.camara.aspect = this.W / this.H;
    this.camara.updateProjectionMatrix();
    this.visH = 2 * this.camara.position.z * Math.tan((this.camara.fov * Math.PI) / 360);
    this.visW = this.visH * this.camara.aspect;
    this.cache.clear();
    this.render();
  }

  /** Posiciones actuales (las mismas cuentas que hace el sombreador). */
  private actuales(): Float32Array {
    const m0 = this.mat.uniforms.uMezcla.value as number;
    const esc = this.mat.uniforms.uEscalonado.value as number;
    const out = new Float32Array(this.n * 3);
    for (let i = 0; i < this.n; i++) {
      let x = Math.min(1, Math.max(0, m0 * (1 + esc) - this.semillas[i] * esc));
      x = x * x * x * (x * (x * 6 - 15) + 10);
      for (let k = 0; k < 3; k++) {
        const j = i * 3 + k;
        out[j] = this.desde[j] + (this.hacia[j] - this.desde[j]) * x;
      }
    }
    return out;
  }

  /** Lleva las partículas a una forma nueva. */
  irA(destino: Float32Array, duracion = 1.2, opciones: { escalonado?: number; vuelo?: number; alTerminar?: () => void } = {}) {
    const actual = this.actuales();
    this.desde.set(actual);
    this.hacia.set(destino.subarray(0, this.n * 3));
    (this.geo.getAttribute('aDesde') as THREE.BufferAttribute).needsUpdate = true;
    (this.geo.getAttribute('aHacia') as THREE.BufferAttribute).needsUpdate = true;
    this.mat.uniforms.uEscalonado.value = opciones.escalonado ?? 0.6;
    this.mat.uniforms.uVuelo.value = opciones.vuelo ?? 1.5;
    this.alTerminar = opciones.alTerminar ?? null;
    if (this.calidad.reducido || duracion <= 0) {
      this.mat.uniforms.uMezcla.value = 1;
      this.mezclaDur = 0;
      const fin = this.alTerminar;
      this.alTerminar = null;
      this.render();
      fin?.();
      return;
    }
    this.mat.uniforms.uMezcla.value = 0;
    this.mezclaInicio = this.tiempo;
    this.mezclaDur = duracion;
    this.iniciar();
  }

  fijar(destino: Float32Array) {
    this.desde.set(destino.subarray(0, this.n * 3));
    this.hacia.set(destino.subarray(0, this.n * 3));
    (this.geo.getAttribute('aDesde') as THREE.BufferAttribute).needsUpdate = true;
    (this.geo.getAttribute('aHacia') as THREE.BufferAttribute).needsUpdate = true;
    this.mat.uniforms.uMezcla.value = 1;
    this.mezclaDur = 0;
    this.render();
  }

  // ------------------------------------------------------------------ formas
  private guardada(clave: string, crear: () => Float32Array) {
    const k = `${clave}:${this.W}x${this.H}`;
    let v = this.cache.get(k);
    if (!v) {
      v = crear();
      this.cache.set(k, v);
    }
    return v;
  }
  caos() {
    return this.guardada('caos', () => formaCaos(this.n, Math.max(this.visW, this.visH) * 0.75));
  }
  campo() {
    return this.guardada('campo', () => formaCampo(this.n, this.visW, this.visH));
  }
  monograma() {
    return this.guardada('monograma', () => {
      const alto = Math.min(this.W, this.H) * (this.W < 700 ? 0.34 : 0.4);
      return delPlano(puntosMonograma(this.W, this.H, alto, this.n), this.W, this.H, this.visW, this.visH, 0.25);
    });
  }
  nombre() {
    return this.guardada('nombre', () => {
      const ancho = this.W * (this.W < 700 ? 0.84 : 0.62);
      return delPlano(puntosNombre(this.W, this.H, ['EZEQUIEL', 'BRUNNER'], ancho, this.n), this.W, this.H, this.visW, this.visH, 0.2);
    });
  }
  sobreElementos(elementos: HTMLElement[]) {
    return delPlano(puntosDeElementos(elementos, this.W, this.H, this.n), this.W, this.H, this.visW, this.visH, 0.08);
  }
  neuronal() {
    if (!this.red) {
      const radio = Math.min(this.visW, this.visH) * (this.W < 700 ? 0.44 : 0.46);
      this.red = formaNeuronal(this.n, radio, this.calidad.nivel === 'bajo' ? 170 : 240);
      this.armarLineas(this.red);
    }
    return this.red.posiciones;
  }

  private armarLineas(red: Red) {
    const cant = red.lineas.length / 6;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(red.lineas, 3));
    const t = new Float32Array(cant * 2);
    const fase = new Float32Array(cant * 2);
    const vel = new Float32Array(cant * 2);
    for (let k = 0; k < cant; k++) {
      t[k * 2] = 0;
      t[k * 2 + 1] = 1;
      const f = Math.random();
      const v = 0.08 + Math.random() * 0.22;
      fase[k * 2] = fase[k * 2 + 1] = f;
      vel[k * 2] = vel[k * 2 + 1] = v;
    }
    g.setAttribute('aT', new THREE.BufferAttribute(t, 1));
    g.setAttribute('aFase', new THREE.BufferAttribute(fase, 1));
    g.setAttribute('aVel', new THREE.BufferAttribute(vel, 1));
    this.lineas = new THREE.LineSegments(g, this.matLineas);
    this.lineas.frustumCulled = false;
    this.grupo.add(this.lineas);
  }

  // ------------------------------------------------------------------ modos
  setModo(modo: Modo) {
    this.modo = modo;
    if (modo === 'oculto') {
      this.lienzo.style.opacity = '0';
      this.objetivo.opacidad = 0;
      window.setTimeout(() => this.modo === 'oculto' && this.detener(), 700);
      return;
    }
    this.lienzo.style.opacity = '1';
    this.objetivo = { ...AJUSTES[modo] };
    // la red se corre a la derecha en pantallas anchas (el título queda abajo a la izquierda)
    this.desplazamiento = modo === 'neuronal' ? { x: this.W > 900 ? this.visW * 0.17 : 0, y: this.W > 900 ? this.visH * 0.04 : this.visH * 0.14 } : { x: 0, y: 0 };
    this.mat.uniforms.uColorB.value = modo === 'polvo' ? COLORES.marfil : COLORES.azul;
    if (modo !== 'neuronal') {
      this.rot.vx = 0;
      this.rot.vy = 0;
    } else {
      this.rot.vy = 0.0011;
    }
    this.iniciar();
  }

  /** 0 a 1: el desplazamiento expande la red (cambia su forma con el scroll). */
  setExpansion(v: number) {
    this.objetivo.expansion = Math.max(0, Math.min(1.5, v));
  }

  setOpacidad(v: number) {
    this.objetivo.opacidad = v;
  }

  // ------------------------------------------------------------------ puntero y tacto
  private escucharPuntero() {
    const { signal } = this.oyentes;
    const mover = (x: number, y: number) => {
      this.puntero.tx = (x / this.W - 0.5) * this.visW;
      this.puntero.ty = -(y / this.H - 0.5) * this.visH;
      this.puntero.nx = (x / this.W) * 2 - 1;
      this.puntero.ny = (y / this.H) * 2 - 1;
    };
    window.addEventListener('pointermove', (e) => {
      mover(e.clientX, e.clientY);
      if (this.rot.arrastrando) {
        this.rot.vy = (e.clientX - this.rot.px) * 0.0006;
        this.rot.vx = (e.clientY - this.rot.py) * 0.0004;
        this.rot.px = e.clientX;
        this.rot.py = e.clientY;
      }
    }, { passive: true, signal });
    window.addEventListener('pointerdown', (e) => {
      mover(e.clientX, e.clientY);
      if (this.modo === 'neuronal') {
        this.rot.arrastrando = true;
        this.rot.px = e.clientX;
        this.rot.py = e.clientY;
      }
    }, { passive: true, signal });
    const soltar = () => {
      this.rot.arrastrando = false;
      if (this.calidad.tactil) this.puntero.ty = 9999; // al soltar el dedo, la repulsión se va
    };
    window.addEventListener('pointerup', soltar, { passive: true, signal });
    window.addEventListener('pointercancel', soltar, { passive: true, signal });
    document.addEventListener('pointerleave', () => (this.puntero.ty = 9999), { signal });
    window.addEventListener('resize', () => this.medir(), { signal });
  }

  // ------------------------------------------------------------------ cuadro a cuadro
  iniciar() {
    if (this.corriendo || this.modo === 'oculto' || document.hidden) return;
    this.corriendo = true;
    this.ultimo = performance.now();
    const paso = (ahora: number) => {
      if (!this.corriendo) return;
      this.raf = requestAnimationFrame(paso);
      const minimo = 1000 / this.calidad.fps;
      if (ahora - this.ultimo < minimo - 1) return;
      const dt = Math.min(0.05, (ahora - this.ultimo) / 1000);
      this.ultimo = ahora;
      this.cuadro(dt);
      if (this.calidad.reducido && this.mezclaDur === 0 && this.estable()) this.detener();
    };
    this.raf = requestAnimationFrame(paso);
  }

  detener() {
    this.corriendo = false;
    cancelAnimationFrame(this.raf);
  }

  private estable() {
    const u = this.mat.uniforms;
    return Math.abs((u.uOpacidad.value as number) - this.objetivo.opacidad) < 0.01;
  }

  private cuadro(dt: number) {
    if (!this.calidad.reducido) this.tiempo += dt;
    const u = this.mat.uniforms;
    // suavizado de ajustes
    const k = 1 - Math.exp(-dt * 3.2);
    const acercar = (nombre: string, objetivo: number) => {
      u[nombre].value += (objetivo - (u[nombre].value as number)) * k;
    };
    acercar('uOpacidad', this.objetivo.opacidad);
    acercar('uRuido', this.calidad.reducido ? 0 : this.objetivo.ruido);
    acercar('uDensidad', this.objetivo.densidad);
    acercar('uTam', this.objetivo.tam);
    acercar('uProporcionB', this.objetivo.proporcionB);
    acercar('uExpansion', this.objetivo.expansion);
    acercar('uFuerza', this.calidad.reducido ? 0 : this.objetivo.fuerza);
    u.uTiempo.value = this.tiempo;
    const ml = this.matLineas.uniforms;
    ml.uOpacidad.value += (this.objetivo.lineas * (u.uOpacidad.value as number) - (ml.uOpacidad.value as number)) * k;
    ml.uTiempo.value = this.tiempo;
    ml.uExpansion.value = u.uExpansion.value;

    // transición de forma
    if (this.mezclaDur > 0) {
      const m = Math.min(1, (this.tiempo - this.mezclaInicio) / this.mezclaDur);
      u.uMezcla.value = m;
      if (m >= 1) {
        this.mezclaDur = 0;
        const fin = this.alTerminar;
        this.alTerminar = null;
        fin?.();
      }
    }

    // puntero suavizado
    const kp = 1 - Math.exp(-dt * 8);
    if (this.puntero.ty > 999) this.puntero.y += (9999 - this.puntero.y) * 0.02;
    else {
      if (this.puntero.y > 999) this.puntero.y = this.puntero.ty;
      this.puntero.x += (this.puntero.tx - this.puntero.x) * kp;
      this.puntero.y += (this.puntero.ty - this.puntero.y) * kp;
    }
    (u.uPuntero.value as THREE.Vector3).set(this.puntero.x, this.puntero.y, 0);

    // cámara: leve paralaje con el puntero
    if (!this.calidad.reducido) {
      const cx = this.modo === 'neuronal' ? 0 : this.puntero.nx * 0.35;
      const cy = this.modo === 'neuronal' ? 0 : -this.puntero.ny * 0.22;
      this.camara.position.x += (cx - this.camara.position.x) * k * 0.6;
      this.camara.position.y += (cy - this.camara.position.y) * k * 0.6;
      this.camara.lookAt(0, 0, 0);
    }

    // rotación de la red
    if (this.modo === 'neuronal' && !this.calidad.reducido) {
      if (!this.rot.arrastrando) {
        this.rot.vy += (0.0011 + this.puntero.nx * 0.0012 - this.rot.vy) * 0.03;
        this.rot.vx += (this.puntero.ny * 0.0006 - this.rot.vx) * 0.03;
      }
      this.grupo.rotation.y += this.rot.vy * (dt * 60);
      this.grupo.rotation.x = Math.max(-0.6, Math.min(0.6, this.grupo.rotation.x + this.rot.vx * (dt * 60)));
    } else {
      this.grupo.rotation.y += (0 - this.grupo.rotation.y) * k;
      this.grupo.rotation.x += (0 - this.grupo.rotation.x) * k;
    }
    this.grupo.position.x += (this.desplazamiento.x - this.grupo.position.x) * k;
    this.grupo.position.y += (this.desplazamiento.y - this.grupo.position.y) * k;
    this.alCuadro?.(this.tiempo);
    this.render();
  }

  render() {
    this.renderer.render(this.escena, this.camara);
  }

  /** Datos para mostrar en pantalla (cantidad real de partículas y conexiones). */
  get resumen() {
    return { particulas: this.n, nodos: this.red?.nodos ?? 0, conexiones: this.red?.conexiones ?? 0 };
  }
}
