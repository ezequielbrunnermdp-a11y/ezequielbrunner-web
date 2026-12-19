'use client';
// Portada: nombre monumental asimétrico, retrato con luz que sigue al cursor y la intro de
// partículas (una vez por sesión). El retrato es la foto real, sin retoques de rasgos.
import { gsap } from 'gsap';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ejecutarIntro, introYaVista } from '@/experience/intro';
import { useExperiencia } from './Experiencia';

interface Props {
  nombre: string;
  frase: string;
  areas: string[];
  ubicacion: string;
  coordenadas: string;
}

function Letras({ texto }: { texto: string }) {
  return (
    <>
      {[...texto].map((c, i) => (
        <span className="letra" key={i}>
          {c}
        </span>
      ))}
    </>
  );
}

export default function Portada({ nombre, frase, areas, ubicacion, coordenadas }: Props) {
  const { escenario, calidad, listo, desplazarA } = useExperiencia();
  const raiz = useRef<HTMLElement>(null);
  const hecho = useRef(false);

  useEffect(() => {
    if (!listo || hecho.current || !raiz.current) return;
    hecho.current = true;
    const html = document.documentElement;
    const el = raiz.current;
    const filas = [...el.querySelectorAll<HTMLElement>('[data-letras]')];
    const reducido = !!calidad?.reducido;

    const mostrar = (conIntro: boolean) => {
      html.classList.remove('intro');
      if (reducido) return;
      const letras = el.querySelectorAll('.letra');
      if (conIntro) gsap.from(letras, { opacity: 0, duration: 0.9, stagger: 0.025, ease: 'power2.out' });
      else gsap.from(letras, { yPercent: 105, opacity: 0, duration: 1.2, stagger: 0.035, ease: 'expo.out' });
      gsap.from(el.querySelector('.portada-retrato'), { y: 60, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.15 });
      gsap.from(el.querySelectorAll('.portada-pie > *'), { y: 24, opacity: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', delay: 0.35 });
    };

    const conIntro = !!escenario && !reducido && html.classList.contains('intro') && !introYaVista();
    if (conIntro) {
      // el botón vive fuera de React: la intro lo quita al terminar
      const omitir = document.createElement('button');
      omitir.type = 'button';
      omitir.className = 'omitir';
      omitir.textContent = 'Omitir intro';
      document.body.appendChild(omitir);
      void ejecutarIntro({ escenario: escenario!, letras: () => filas, mostrar: () => mostrar(true), omitir });
    } else {
      html.classList.remove('intro');
      if (escenario) {
        escenario.setModo('campo');
        escenario.irA(escenario.campo(), 1.6, { escalonado: 0.8, vuelo: 2.5 });
      }
      mostrar(false);
    }
  }, [listo, escenario, calidad]);

  // luz y paralaje del retrato con el puntero (solo con mouse)
  useEffect(() => {
    if (!listo || !calidad || calidad.tactil || calidad.reducido) return;
    const retrato = raiz.current?.querySelector<HTMLElement>('.portada-retrato');
    if (!retrato) return;
    const mover = (ev: PointerEvent) => {
      const nx = ev.clientX / innerWidth - 0.5;
      const ny = ev.clientY / innerHeight - 0.5;
      retrato.style.setProperty('--px', `${(-nx * 18).toFixed(1)}px`);
      retrato.style.setProperty('--py', `${(-ny * 10).toFixed(1)}px`);
      const r = retrato.getBoundingClientRect();
      retrato.style.setProperty('--lx', `${(((ev.clientX - r.left) / r.width) * 100).toFixed(0)}%`);
      retrato.style.setProperty('--ly', `${(((ev.clientY - r.top) / r.height) * 100).toFixed(0)}%`);
    };
    addEventListener('pointermove', mover, { passive: true });
    return () => removeEventListener('pointermove', mover);
  }, [listo, calidad]);

  return (
    <section className="portada" aria-labelledby="portada-titulo" ref={raiz}>
      <div className="portada-luz portada-capa" aria-hidden="true" />
      <div className="portada-haz portada-capa" aria-hidden="true" />
      <h1 className="portada-nombre" id="portada-titulo" aria-label={nombre}>
        <span className="r1" data-letras="">
          <Letras texto="Ezequiel" />
        </span>{' '}
        <span className="r2" data-letras="">
          <Letras texto="Brunner" />
        </span>
      </h1>
      <div className="portada-retrato portada-capa" style={{ '--mascara': 'url(/img/retrato-recorte-697.webp)' } as React.CSSProperties}>
        <img
          src="/img/retrato-recorte-697.webp"
          srcSet="/img/retrato-recorte-480.webp 480w, /img/retrato-recorte-697.webp 697w"
          sizes="(max-width: 760px) 60vw, 40vw"
          alt="Retrato de Ezequiel Brunner"
          width={697}
          height={1046}
          fetchPriority="high"
        />
        <span className="brillo" aria-hidden="true" />
      </div>
      <div className="portada-pie portada-capa">
        <p className="portada-frase">{frase}</p>
        <p className="portada-areas">
          {areas.map((a, i) => (
            <span key={a}>
              {i > 0 ? ' · ' : ''}
              <b>{a}</b>
            </span>
          ))}
        </p>
        <div className="portada-lugar">
          <span className="lugar">{ubicacion}</span>
          <span className="coords">{coordenadas}</span>
          <Link
            className="portada-bajar"
            href="/#indice"
            onClick={(e) => {
              const destino = document.getElementById('indice');
              if (destino) {
                e.preventDefault();
                desplazarA(destino);
              }
            }}
          >
            <i />
            Explorar
          </Link>
        </div>
      </div>
    </section>
  );
}
