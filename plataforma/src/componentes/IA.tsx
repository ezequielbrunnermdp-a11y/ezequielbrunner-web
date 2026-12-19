'use client';
// Sección 02: datos vivos de la red neuronal, la red que se abre con el scroll, la línea de
// tiempo de la IA y la demostración del laboratorio.
import { useEffect, useRef, useState } from 'react';
import type { HitoIA } from '@/lib/tipos';
import { useExperiencia } from './Experiencia';
import { ControlesTira } from './Interactivos';

export function DatosRed() {
  const { escenario, calidad, listo } = useExperiencia();
  const [datos, setDatos] = useState<{ particulas: number; nodos: number; conexiones: number } | null>(null);

  useEffect(() => {
    if (!listo || !escenario) return;
    escenario.neuronal(); // arma (o reutiliza) la red para leer sus números
    setDatos(escenario.resumen);
    const alDesplazar = () => {
      const p = scrollY / innerHeight;
      escenario.setExpansion(Math.min(1.2, p * 0.9));
      escenario.setOpacidad(p > 0.85 ? 0.35 : 1);
    };
    addEventListener('scroll', alDesplazar, { passive: true });
    alDesplazar();
    return () => {
      removeEventListener('scroll', alDesplazar);
      escenario.setExpansion(0);
      escenario.setOpacidad(1);
    };
  }, [listo, escenario]);

  const fmt = (n?: number) => (n == null ? '—' : n.toLocaleString('es-AR'));
  return (
    <p className="ia-datos">
      <span className="vivo">
        <b>{fmt(datos?.particulas)}</b> partículas
      </span>
      <span>
        <b>{fmt(datos?.nodos)}</b> nodos
      </span>
      <span>
        <b>{fmt(datos?.conexiones)}</b> conexiones
      </span>
      <span>{calidad?.tactil ? 'Arrastrá para girar la red' : 'Mové el cursor o arrastrá para girar la red'}</span>
    </p>
  );
}

export function LineaTiempoIA({ hitos }: { hitos: HitoIA[] }) {
  const linea = useRef<HTMLDivElement>(null);
  const barra = useRef<HTMLElement>(null);
  const [activo, setActivo] = useState(0);

  useEffect(() => {
    const el = linea.current;
    if (!el) return;
    const actualizar = () => {
      const max = el.scrollWidth - el.clientWidth;
      if (barra.current) barra.current.style.width = `${max > 0 ? (el.scrollLeft / max) * 100 : 100}%`;
      const centro = el.getBoundingClientRect().left + 80;
      const tarjetas = [...el.querySelectorAll<HTMLElement>('.hito-ia')];
      let mejor = 0;
      let distancia = Infinity;
      tarjetas.forEach((h, i) => {
        const d = Math.abs(h.getBoundingClientRect().left - centro);
        if (d < distancia) {
          distancia = d;
          mejor = i;
        }
      });
      setActivo(mejor);
    };
    el.addEventListener('scroll', actualizar, { passive: true });
    addEventListener('resize', actualizar);
    actualizar();
    return () => {
      el.removeEventListener('scroll', actualizar);
      removeEventListener('resize', actualizar);
    };
  }, []);

  return (
    <>
      <div className="cabecera-banda">
        <div>
          <p className="rotulo">
            {hitos[0]?.anio ?? '1950'} — {hitos[hitos.length - 1]?.anio ?? ''}
          </p>
          <h2 className="titulo-seccion" id="historia-titulo" style={{ marginTop: 16 }}>
            Línea de tiempo
          </h2>
        </div>
        <ControlesTira objetivo="linea-tiempo" />
      </div>
      <div className="linea-tiempo" id="linea-tiempo" tabIndex={0} aria-label="Hitos de la inteligencia artificial" ref={linea}>
        {hitos.map((h, i) => (
          <article className={`hito-ia${i === activo ? ' activo' : ''}`} key={`${h.anio}-${h.titulo}`}>
            <p className="anio">{h.anio}</p>
            <h3>{h.titulo}</h3>
            <p>{h.texto}</p>
          </article>
        ))}
      </div>
      <div className="progreso-linea">
        <i ref={barra} />
      </div>
    </>
  );
}

// datos de ejemplo, inventados y marcados como tales en la página
const EQUIPO = [
  { n: 'Camarero A', cubierto: 9800, ticket: 24100, clave: 31 },
  { n: 'Camarero B', cubierto: 11200, ticket: 21900, clave: 18 },
  { n: 'Camarero C', cubierto: 8700, ticket: 26300, clave: 25 },
  { n: 'Camarero D', cubierto: 10400, ticket: 19800, clave: 34 },
  { n: 'Camarero E', cubierto: 7900, ticket: 22800, clave: 12 },
  { n: 'Camarero F', cubierto: 9300, ticket: 20500, clave: 27 },
];
type Indicador = 'cubierto' | 'ticket' | 'clave';

export function DemoRanking() {
  const [k, setK] = useState<Indicador>('cubierto');
  const orden = [...EQUIPO].sort((a, b) => b[k] - a[k]);
  const max = orden[0][k];
  const fmt = (v: number) => (k === 'clave' ? `${v} u.` : `$${v.toLocaleString('es-AR')}`);
  const opciones: [Indicador, string][] = [
    ['cubierto', 'Facturación por cubierto'],
    ['ticket', 'Ticket promedio'],
    ['clave', 'Productos clave'],
  ];
  return (
    <div className="demo" id="demo-ranking">
      <p className="rotulo">Demostración interactiva</p>
      <p style={{ margin: '10px 0 16px', color: 'var(--plata)' }}>Elegí el indicador y mirá cómo cambia el ranking y la propuesta de salones.</p>
      <div className="chips" role="group" aria-label="Indicador">
        {opciones.map(([valor, nombre]) => (
          <button key={valor} type="button" className="chip" aria-pressed={k === valor} onClick={() => setK(valor)}>
            {nombre}
          </button>
        ))}
      </div>
      <div className="demo-tabla" style={{ marginTop: 16 }}>
        {orden.map((p, i) => (
          <div className="demo-fila" key={p.n}>
            <span className="mono">{i + 1}</span>
            <span>{p.n}</span>
            <span>
              <span className="barra" style={{ display: 'block', width: `${((p[k] / max) * 100).toFixed(0)}%` }} />
            </span>
            <span className="valor">{fmt(p[k])}</span>
          </div>
        ))}
      </div>
      <div className="demo-salones">
        <div>
          <b>Salón principal</b>
          {orden.filter((_, i) => i % 2 === 0).map((p) => p.n).join(', ')}
        </div>
        <div>
          <b>Salón terraza</b>
          {orden.filter((_, i) => i % 2 === 1).map((p) => p.n).join(', ')}
        </div>
      </div>
      <p className="nota-pequena">Datos de ejemplo, inventados para la demostración. El sistema real usa las ventas del sistema de gestión.</p>
    </div>
  );
}
