'use client';
// Portada: una pieza de titanio en un espacio negro, iluminada como en una galería. Al
// desplazarse, el anillo de tres caras se funde en una gota de metal líquido que refleja el
// nombre. El texto vive en el HTML (siempre legible, accesible e indexable); el lienzo es
// decoración. Sin WebGL, con «reducir movimiento» o en equipos lentos queda un póster fijo.
import { useEffect, useRef, useState } from 'react';
import type { Calidad, MotorEscultura } from '@/escultura/motor';

type Eje = { numero: string; titulo: string; detalle: string };

type Props = {
  nombre: string;
  frase: string;
  ubicacion: string;
  coordenadas: string;
  ejes: Eje[];
};

type Modo = 'cargando' | 'webgl' | 'poster';

function calidadInicial(): Calidad {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return 'baja';
  const memoria = nav.deviceMemory ?? 4;
  const nucleos = nav.hardwareConcurrency ?? 4;
  if (matchMedia('(pointer: coarse)').matches) return memoria >= 6 && nucleos >= 6 ? 'media' : 'baja';
  return memoria >= 8 && nucleos >= 8 ? 'alta' : 'media';
}

const limitar = (v: number) => Math.min(1, Math.max(0, v));

export default function Portada({ nombre, frase, ubicacion, coordenadas, ejes }: Props) {
  const seccion = useRef<HTMLElement>(null);
  const escena = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [modo, setModo] = useState<Modo>('cargando');
  const [quieta, setQuieta] = useState(false);
  const partes = nombre.trim().split(/\s+/);

  useEffect(() => {
    const sec = seccion.current;
    const esc = escena.current;
    const cv = lienzo.current;
    if (!sec || !esc || !cv) return;
    const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setQuieta(reducido);
    let motor: MotorEscultura | null = null;
    let vivo = true;
    let pendiente = 0;
    const oyentes = new AbortController();
    const { signal } = oyentes;

    const aPoster = () => {
      if (!vivo) return;
      motor?.destruir();
      motor = null;
      setModo('poster');
      sec.dataset.listo = '1';
    };

    // avance del recorrido: 0 → 1 mientras la pieza se transforma; después el papel la cubre
    const medir = () => {
      pendiente = 0;
      const r = sec.getBoundingClientRect();
      const alto = esc.offsetHeight || window.innerHeight;
      const recorrido = Math.max(1, sec.offsetHeight - alto * 2);
      const avance = reducido ? 0 : limitar(-r.top / recorrido);
      const cubierta = limitar((-r.top - recorrido) / alto);
      sec.style.setProperty('--p', avance.toFixed(4));
      sec.style.setProperty('--cubierta', cubierta.toFixed(4));
      if (motor) {
        motor.objetivo.scroll = avance;
        motor.setVisible(cubierta < 0.995 && r.bottom > 0);
      }
    };
    const pedir = () => {
      if (!pendiente) pendiente = requestAnimationFrame(medir);
    };

    const iniciar = async () => {
      try {
        const { MotorEscultura } = await import('@/escultura/motor');
        if (!vivo) return;
        const fuente = getComputedStyle(document.documentElement).getPropertyValue('--f-sans').trim() || 'system-ui, sans-serif';
        motor = new MotorEscultura(cv, {
          calidad: calidadInicial(),
          nombre: nombre.toUpperCase(),
          fuente,
          alFallar: aPoster,
          alDibujar: () => {
            if (!vivo) return;
            setModo('webgl');
            sec.dataset.listo = '1';
          },
        });
        if (reducido) {
          motor.fotograma({ scroll: 0, intro: 1, punteroX: 0.15, punteroY: -0.1 });
          return;
        }
        medir();
        motor.iniciar();
      } catch (e) {
        console.warn('[portada] sin WebGL2; se muestra el póster', e);
        aPoster();
      }
    };

    window.addEventListener('scroll', pedir, { passive: true, signal });
    window.addEventListener('resize', pedir, { signal });
    if (!reducido) {
      window.addEventListener(
        'pointermove',
        (e) => {
          const x = (e.clientX / window.innerWidth) * 2 - 1;
          const y = (e.clientY / window.innerHeight) * 2 - 1;
          sec.style.setProperty('--bx', `${(50 + x * 32).toFixed(1)}%`);
          if (motor) {
            motor.objetivo.punteroX = x;
            motor.objetivo.punteroY = -y;
            motor.interaccion();
          }
        },
        { passive: true, signal },
      );
    }
    medir();
    // la escultura se carga después del primer pintado: el texto aparece primero
    const espera = 'requestIdleCallback' in window ? (cb: () => void) => window.requestIdleCallback(cb, { timeout: 600 }) : (cb: () => void) => window.setTimeout(cb, 120);
    espera(() => void iniciar());

    return () => {
      vivo = false;
      oyentes.abort();
      cancelAnimationFrame(pendiente);
      motor?.destruir();
    };
  }, [nombre]);

  return (
    <section ref={seccion} className={`portada${quieta ? ' portada--quieta' : ''}`} data-tema="oscuro" data-modo={modo} aria-label="Portada">
      <div ref={escena} className="portada__escena">
        <canvas ref={lienzo} className="portada__lienzo" aria-hidden="true" />
        {modo === 'poster' ? (
          <picture className="portada__poster" aria-hidden="true">
            <source media="(orientation: portrait)" srcSet="/img/portada/poster-vertical.webp" />
            <img src="/img/portada/poster-horizontal.webp" alt="" decoding="async" />
          </picture>
        ) : null}
        <noscript>
          <picture className="portada__poster">
            <source media="(orientation: portrait)" srcSet="/img/portada/poster-vertical.webp" />
            <img src="/img/portada/poster-horizontal.webp" alt="" />
          </picture>
        </noscript>
        <div className="portada__velo" aria-hidden="true" />

        <div className="portada__texto contenedor">
          <h1 className="portada__nombre display">
            {partes.map((p, i) => (
              <span className="portada__linea" key={p + i} style={{ ['--i' as string]: i }}>
                <span className="portada__metal">{p}</span>
                {i < partes.length - 1 ? ' ' : null}
              </span>
            ))}
          </h1>
          <p className="portada__frase">{frase}</p>
        </div>

        <ol className="portada__ejes contenedor" role="list" aria-label="Áreas de trabajo">
          {ejes.map((e, i) => (
            <li key={e.numero} style={{ ['--k' as string]: i }}>
              <span className="portada__eje-numero">{e.numero}</span>
              <span className="portada__eje-titulo">{e.titulo}</span>
              <span className="portada__eje-detalle">{e.detalle}</span>
            </li>
          ))}
        </ol>

        <div className="portada__base contenedor" aria-hidden="true">
          <span>{ubicacion}</span>
          <span className="portada__indicador" />
          <span>{coordenadas}</span>
        </div>
      </div>
    </section>
  );
}
