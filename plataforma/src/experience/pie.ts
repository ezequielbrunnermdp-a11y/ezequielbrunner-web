// El cierre: el nombre de punta a punta, hecho de partículas que se desintegran y vuelven
// a formar el monograma EB. Lienzo 2D (no ocupa otro contexto WebGL) y se detiene fuera de pantalla.

import type { Calidad } from './calidad';
import { dibujarMonograma } from './monograma';
import { aleatorio, FUENTE_DISPLAY, puntosDeDibujo } from './muestreo';

export class PieParticulas {
  private ctx: CanvasRenderingContext2D;
  private n: number;
  private x: Float32Array;
  private y: Float32Array;
  private vx: Float32Array;
  private vy: Float32Array;
  private tipo: Uint8Array;
  private objetivos: Float32Array[] = [];
  private actual = 0;
  private cambio = 0;
  private visible = false;
  private raf = 0;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private puntero = { x: -9999, y: -9999 };
  private t = 0;
  private colores = { marfil: '#F5F3EE', azul: '#426BFF' };
  private observadores: { disconnect(): void }[] = [];

  constructor(private lienzo: HTMLCanvasElement, private calidad: Calidad, private renglones = ['EZEQUIEL BRUNNER']) {
    this.ctx = lienzo.getContext('2d')!;
    this.n = calidad.particulasPie;
    this.x = new Float32Array(this.n);
    this.y = new Float32Array(this.n);
    this.vx = new Float32Array(this.n);
    this.vy = new Float32Array(this.n);
    this.tipo = new Uint8Array(this.n);
    const rnd = aleatorio(4);
    for (let i = 0; i < this.n; i++) this.tipo[i] = rnd() < 0.12 ? 1 : 0;
    this.medir();
    const ro = new ResizeObserver(() => this.medir());
    ro.observe(lienzo);
    const io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this.iniciar();
    }, { threshold: 0.05 });
    io.observe(lienzo);
    this.observadores.push(ro, io);
    lienzo.addEventListener('pointermove', (e) => {
      const r = lienzo.getBoundingClientRect();
      this.puntero.x = e.clientX - r.left;
      this.puntero.y = e.clientY - r.top;
    });
    lienzo.addEventListener('pointerleave', () => (this.puntero.x = this.puntero.y = -9999));
  }

  destruir() {
    this.visible = false;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.observadores.forEach((o) => o.disconnect());
  }

  private medir() {
    const r = this.lienzo.getBoundingClientRect();
    if (r.width < 10) return;
    this.dpr = Math.min(globalThis.devicePixelRatio || 1, 2);
    this.w = r.width;
    this.h = r.height;
    this.lienzo.width = Math.round(r.width * this.dpr);
    this.lienzo.height = Math.round(r.height * this.dpr);
    const renglones = this.w < 620 ? ['EZEQUIEL', 'BRUNNER'] : this.renglones;
    const nombre = puntosDeDibujo(this.w, this.h, (ctx) => {
      const prueba = 100;
      ctx.font = `600 ${prueba}px ${FUENTE_DISPLAY}`;
      const mayor = Math.max(...renglones.map((t) => ctx.measureText(t).width));
      const tam = Math.min((prueba * this.w * 0.98) / mayor, (this.h / renglones.length) * 1.02);
      ctx.font = `600 ${tam}px ${FUENTE_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      renglones.forEach((t, i) => ctx.fillText(t, this.w / 2, this.h / 2 + (i - (renglones.length - 1) / 2) * tam * 0.9));
    }, this.n, 2, 31);
    const mono = puntosDeDibujo(this.w, this.h, (ctx) => dibujarMonograma(ctx, this.w / 2, this.h / 2, this.h * 0.86, 7), this.n, 2, 37);
    this.objetivos = [nombre, mono];
    if (!this.x.some((v) => v !== 0)) {
      for (let i = 0; i < this.n; i++) {
        this.x[i] = nombre[i * 2];
        this.y[i] = nombre[i * 2 + 1];
      }
    }
    this.dibujar();
  }

  private iniciar() {
    if (this.raf || this.calidad.reducido) {
      this.dibujar();
      return;
    }
    let ultimo = performance.now();
    const paso = (ahora: number) => {
      if (!this.visible) {
        this.raf = 0;
        return;
      }
      this.raf = requestAnimationFrame(paso);
      const dt = Math.min(0.05, (ahora - ultimo) / 1000);
      ultimo = ahora;
      this.t += dt;
      // ciclo: el nombre se sostiene, se desintegra, forma el monograma y vuelve
      const sostener = this.actual === 0 ? 3.4 : 2.6;
      if (this.t - this.cambio > sostener) this.alternar();
      this.mover(dt);
      this.dibujar();
    };
    this.raf = requestAnimationFrame(paso);
  }

  private alternar() {
    this.actual = this.actual === 0 ? 1 : 0;
    this.cambio = this.t;
    const rnd = aleatorio(Math.floor(this.t * 1000));
    for (let i = 0; i < this.n; i++) {
      const a = rnd() * Math.PI * 2;
      const f = 2 + rnd() * 7;
      this.vx[i] += Math.cos(a) * f;
      this.vy[i] += Math.sin(a) * f;
    }
  }

  private mover(dt: number) {
    const obj = this.objetivos[this.actual];
    if (!obj) return;
    const escala = dt * 60;
    const demora = Math.min(1, (this.t - this.cambio) / 0.45); // primero se dispersan, después vuelven
    const resorte = 0.012 + 0.05 * demora;
    for (let i = 0; i < this.n; i++) {
      let ax = (obj[i * 2] - this.x[i]) * resorte;
      let ay = (obj[i * 2 + 1] - this.y[i]) * resorte;
      const dx = this.x[i] - this.puntero.x;
      const dy = this.y[i] - this.puntero.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 6400) {
        const f = (1 - d2 / 6400) * 2.2;
        const d = Math.sqrt(d2) || 1;
        ax += (dx / d) * f;
        ay += (dy / d) * f;
      }
      this.vx[i] = (this.vx[i] + ax * escala) * 0.86;
      this.vy[i] = (this.vy[i] + ay * escala) * 0.86;
      this.x[i] += this.vx[i] * escala;
      this.y[i] += this.vy[i] * escala;
    }
  }

  private dibujar() {
    const { ctx, dpr } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    const tam = this.w < 620 ? 1.5 : 1.7;
    for (const capa of [0, 1]) {
      ctx.fillStyle = capa === 0 ? this.colores.marfil : this.colores.azul;
      for (let i = 0; i < this.n; i++) {
        if (this.tipo[i] !== capa) continue;
        ctx.fillRect(this.x[i], this.y[i], tam, tam);
      }
    }
  }
}
