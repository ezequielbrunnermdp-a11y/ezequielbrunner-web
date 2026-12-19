// Motor de la escultura: WebGL2 puro (sin Three.js) para que la portada cargue rápido en el celular.
// Dibuja un único triángulo a pantalla completa; todo lo demás ocurre en el shader.
import { FRAGMENTO, VERTICE } from './shader';

export type Calidad = 'alta' | 'media' | 'baja';

export type OpcionesMotor = {
  calidad: Calidad;
  /** Texto que la pieza refleja (la pared detrás de la cámara). */
  nombre?: string;
  /** Familia tipográfica para dibujar el reflejo del nombre. */
  fuente?: string;
  /** Conserva el último cuadro (capturas y pruebas). */
  conservarCuadro?: boolean;
  /** Se llama si WebGL falla, se pierde el contexto o el equipo no da abasto: la portada muestra el póster. */
  alFallar?: (motivo: 'contexto' | 'lento') => void;
  /** Encuadre fijo (estudios para portadas): desplazamiento de lente y radio de la pieza en pantalla. */
  encuadreFijo?: { x: number; y: number; radio: number };
  /** Se llama una vez, cuando se dibujó el primer cuadro. */
  alDibujar?: () => void;
};

export type Estado = {
  scroll: number; // 0..1, avance dentro de la portada
  punteroX: number; // -1..1
  punteroY: number; // -1..1
  intro: number; // 0..1, encendido de las luces
};

const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (a: number, b: number, v: number) => {
  const t = limitar((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mezclar = (a: number, b: number, t: number) => a + (b - a) * t;

/** Matriz de rotación (columna mayor) para pasar del mundo al objeto: transpuesta de Ry(yaw)·Rx(pitch). */
function matrizObjeto(yaw: number, pitch: number): Float32Array {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  // R = Ry * Rx
  const r00 = cy, r01 = sy * sp, r02 = sy * cp;
  const r10 = 0, r11 = cp, r12 = -sp;
  const r20 = -sy, r21 = cy * sp, r22 = cy * cp;
  // inversa = transpuesta; en columna mayor, la columna j de R^T es la fila j de R
  return new Float32Array([r00, r01, r02, r10, r11, r12, r20, r21, r22]);
}

/** Parámetros de la forma según el avance del scroll: anillo triangular → gota de metal líquido. */
export function formaSegun(scroll: number) {
  const circular = suave(0.06, 0.58, scroll);
  const cierre = suave(0.28, 0.95, scroll);
  return {
    R: mezclar(1.0, 0.0, cierre),
    r: mezclar(0.27, 1.15, cierre),
    redondeo: mezclar(0.1, 0.1, cierre),
    circulo: circular,
    flujo: 0.006 + 0.03 * Math.sin(Math.PI * suave(0.05, 0.95, scroll)),
    pitch: mezclar(-1.22, -0.55, suave(0.0, 0.85, scroll)),
    yawExtra: scroll * 1.1,
  };
}

export class MotorEscultura {
  private gl: WebGL2RenderingContext;
  private programa: WebGLProgram;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private textura: WebGLTexture | null = null;
  private cuadro = 0;
  private corriendo = false;
  private visible = true;
  private inicio = performance.now();
  private ultimo = 0;
  private tiempo = 0;
  private escala = 1;
  private escalaMax = 1;
  private muestras: number[] = [];
  private ultimaInteraccion = performance.now();
  private observador: ResizeObserver;
  private oyentes = new AbortController();
  private encuadre: [number, number] = [0, 0];
  private dist = 9;
  private lentitud = 0;
  private primero = true;

  /** Estado actual (suavizado) y objetivo hacia el que se mueve. */
  estado: Estado = { scroll: 0, punteroX: 0, punteroY: 0, intro: 0 };
  objetivo: Estado = { scroll: 0, punteroX: 0, punteroY: 0, intro: 1 };
  congelado = false;

  constructor(
    private lienzo: HTMLCanvasElement,
    private op: OpcionesMotor,
  ) {
    const gl = lienzo.getContext('webgl2', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: !!op.conservarCuadro,
    });
    if (!gl) throw new Error('WebGL2 no disponible');
    this.gl = gl;
    this.programa = this.compilar();
    this.preparar();
    this.escalaMax = op.calidad === 'alta' ? 2 : op.calidad === 'media' ? 1.5 : 1.25;
    this.escala = this.escalaMax;
    this.observador = new ResizeObserver(() => this.redimensionar());
    this.observador.observe(lienzo);
    this.redimensionar();
    const { signal } = this.oyentes;
    lienzo.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        this.detener();
        this.op.alFallar?.('contexto');
      },
      { signal },
    );
    document.addEventListener('visibilitychange', () => (document.hidden ? this.pausar() : this.reanudar()), { signal });
    void this.dibujarNombre();
  }

  private compilar(): WebGLProgram {
    const gl = this.gl;
    const crear = (tipo: number, fuente: string) => {
      const s = gl.createShader(tipo)!;
      gl.shaderSource(s, fuente);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'error de shader');
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, crear(gl.VERTEX_SHADER, VERTICE));
    gl.attachShader(p, crear(gl.FRAGMENT_SHADER, FRAGMENTO));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'error de programa');
    return p;
  }

  private preparar() {
    const gl = this.gl;
    gl.useProgram(this.programa);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(this.programa, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['uRes', 'uTime', 'uIntro', 'uCalidad', 'uEncuadre', 'uDist', 'uLuz', 'uNombre', 'uObj', 'uR', 'ur', 'uRedondeo', 'uCirculo', 'uFlujo', 'uGiro', 'uExpo', 'uTorsion']) {
      this.u[n] = gl.getUniformLocation(this.programa, n);
    }
    // textura vacía hasta que la tipografía esté lista
    this.textura = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.textura);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([0]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(this.u.uNombre, 0);
  }

  /** Dibuja el nombre en una textura con mipmaps: la pieza lo refleja, más o menos nítido según la rugosidad. */
  private async dibujarNombre() {
    const texto = this.op.nombre ?? 'EZEQUIEL BRUNNER';
    const familia = this.op.fuente ?? 'system-ui, sans-serif';
    try {
      await Promise.race([document.fonts.load(`600 160px ${familia}`), new Promise((r) => setTimeout(r, 1500))]);
    } catch {
      /* sin la tipografía se usa la del sistema */
    }
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 512;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 200px ${familia}`;
    ctx.fillText(texto, c.width / 2, c.height / 2, c.width * 0.92);
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.textura);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (!this.corriendo) this.dibujar();
  }

  private redimensionar() {
    const ancho = this.lienzo.clientWidth || 1;
    const alto = this.lienzo.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const k = Math.min(dpr, this.escala);
    const w = Math.max(1, Math.round(ancho * k));
    const h = Math.max(1, Math.round(alto * k));
    if (this.lienzo.width !== w || this.lienzo.height !== h) {
      this.lienzo.width = w;
      this.lienzo.height = h;
    }
    const aspecto = ancho / alto;
    // encuadre: en horizontal la pieza se corre a la derecha; en vertical sube y se achica para entrar a lo ancho
    let radioPantalla: number;
    if (this.op.encuadreFijo) {
      this.encuadre = [this.op.encuadreFijo.x, this.op.encuadreFijo.y];
      radioPantalla = this.op.encuadreFijo.radio;
    } else if (aspecto >= 1) {
      this.encuadre = [0.19 * Math.min(aspecto, 1.9), 0.035];
      radioPantalla = 0.3;
    } else {
      this.encuadre = [0, 0.17];
      radioPantalla = Math.min(0.3, 0.37 * aspecto);
    }
    this.dist = (1.46 * 1.9) / radioPantalla;
    if (!this.corriendo) this.dibujar();
  }

  /** Avanza el estado suavizado y dibuja un cuadro. */
  private dibujar(ahora = performance.now()) {
    const gl = this.gl;
    const dt = Math.min(0.05, (ahora - (this.ultimo || ahora)) / 1000);
    this.ultimo = ahora;
    if (!this.congelado) this.tiempo += dt;
    const e = this.estado, o = this.objetivo;
    const k = 1 - Math.pow(0.0008, dt); // inercia pesada, como una pieza de verdad
    e.scroll += (o.scroll - e.scroll) * (1 - Math.pow(0.002, dt));
    e.punteroX += (o.punteroX - e.punteroX) * k;
    e.punteroY += (o.punteroY - e.punteroY) * k;
    e.intro = o.intro >= e.intro ? Math.min(o.intro, e.intro + dt / 2.4) : o.intro;

    const f = formaSegun(e.scroll);
    const t = this.tiempo;
    const yaw = 0.42 * Math.sin(t * 0.11) + f.yawExtra + e.punteroX * 0.32;
    const pitch = f.pitch + e.punteroY * 0.16;

    gl.useProgram(this.programa);
    gl.viewport(0, 0, this.lienzo.width, this.lienzo.height);
    gl.uniform2f(this.u.uRes, this.lienzo.width, this.lienzo.height);
    gl.uniform1f(this.u.uTime, t);
    gl.uniform1f(this.u.uIntro, e.intro);
    gl.uniform1f(this.u.uCalidad, this.op.calidad === 'alta' ? 1 : 0);
    // al final del recorrido la gota se centra: el nombre reflejado queda en el eje de la página
    const centrar = this.op.encuadreFijo ? 0 : suave(0.5, 0.98, e.scroll);
    gl.uniform2f(this.u.uEncuadre, this.encuadre[0] * (1 - centrar), this.encuadre[1] * (1 - 0.35 * centrar));
    gl.uniform1f(this.u.uDist, this.dist);
    gl.uniform2f(this.u.uLuz, e.punteroX, e.punteroY);
    gl.uniformMatrix3fv(this.u.uObj, false, matrizObjeto(yaw, pitch));
    gl.uniform1f(this.u.uR, f.R);
    gl.uniform1f(this.u.ur, f.r);
    gl.uniform1f(this.u.uRedondeo, f.redondeo);
    gl.uniform1f(this.u.uCirculo, f.circulo);
    gl.uniform1f(this.u.uFlujo, f.flujo);
    gl.uniform1f(this.u.uGiro, t * 0.09);
    gl.uniform1f(this.u.uTorsion, 2 / 3);
    gl.uniform1f(this.u.uExpo, 1.0 - 0.25 * suave(0.5, 1, e.scroll));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (this.primero) {
      this.primero = false;
      this.op.alDibujar?.();
    }
  }

  private bucle = (ahora: number) => {
    if (!this.corriendo) return;
    this.cuadro = requestAnimationFrame(this.bucle);
    // en el celular, quieto y sin interacción, alcanza con 30 cuadros por segundo
    const quieto = ahora - this.ultimaInteraccion > 3500;
    if (this.op.calidad === 'baja' && quieto && ahora - this.ultimo < 30) return;
    const antes = this.ultimo;
    this.dibujar(ahora);
    this.ajustarCalidad(ahora - antes);
  };

  /** Resolución adaptable: si los cuadros tardan, baja la escala; si sobra, la recupera de a poco. */
  private ajustarCalidad(ms: number) {
    if (!(ms > 0 && ms < 250)) return;
    this.muestras.push(ms);
    if (this.muestras.length < 45) return;
    const prom = this.muestras.reduce((a, b) => a + b, 0) / this.muestras.length;
    this.muestras = [];
    const objetivoMs = this.op.calidad === 'baja' ? 34 : 18;
    // con la resolución al mínimo y todavía lento: mejor el póster que una animación a los saltos
    if (this.escala <= 0.5 && prom > objetivoMs * 1.6) {
      if (++this.lentitud >= 3) {
        this.detener();
        this.op.alFallar?.('lento');
      }
      return;
    }
    this.lentitud = 0;
    if (prom > objetivoMs * 1.3 && this.escala > 0.5) {
      this.escala = Math.max(0.5, this.escala * 0.85);
      this.redimensionar();
    } else if (prom < objetivoMs * 0.7 && this.escala < this.escalaMax) {
      this.escala = Math.min(this.escalaMax, this.escala * 1.06);
      this.redimensionar();
    }
  }

  interaccion() {
    this.ultimaInteraccion = performance.now();
  }

  iniciar() {
    if (this.corriendo) return;
    this.corriendo = true;
    this.ultimo = performance.now();
    this.cuadro = requestAnimationFrame(this.bucle);
  }

  detener() {
    this.corriendo = false;
    cancelAnimationFrame(this.cuadro);
  }

  private pausar() {
    this.visible = false;
    this.detener();
  }

  private reanudar() {
    if (this.visible) return;
    this.visible = true;
    this.iniciar();
  }

  /** Para el observador de visibilidad: fuera de pantalla no se dibuja nada. */
  setVisible(v: boolean) {
    if (v) {
      this.visible = true;
      if (!document.hidden) this.iniciar();
    } else {
      this.visible = false;
      this.detener();
    }
  }

  /** Dibuja un cuadro fijo con un estado dado (póster, pruebas, movimiento reducido). */
  fotograma(estado: Partial<Estado>, tiempo = 6) {
    Object.assign(this.estado, estado);
    Object.assign(this.objetivo, estado);
    this.tiempo = tiempo;
    this.congelado = true;
    this.ultimo = performance.now();
    this.dibujar(this.ultimo);
  }

  destruir() {
    this.detener();
    this.oyentes.abort();
    this.observador.disconnect();
    const gl = this.gl;
    if (this.textura) gl.deleteTexture(this.textura);
    gl.deleteProgram(this.programa);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
