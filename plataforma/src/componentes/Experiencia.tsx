'use client';
// La capa que sobrevive a la navegación: un solo lienzo WebGL con las partículas, el
// desplazamiento suave, el cursor propio, la cortina entre secciones, la imagen que se
// expande de la tarjeta a la nota y las apariciones al hacer scroll.
import { gsap } from 'gsap';
import Lenis from 'lenis';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { detectarCalidad, type Calidad } from '@/experience/calidad';
import { activarCursor } from '@/experience/cursor';
import { Escenario } from '@/experience/escenario';

interface ContextoExperiencia {
  escenario: Escenario | null;
  calidad: Calidad | null;
  listo: boolean;
  desplazarA: (el: HTMLElement) => void;
  aviso: (texto: string) => void;
}

const Contexto = createContext<ContextoExperiencia>({
  escenario: null,
  calidad: null,
  listo: false,
  desplazarA: (el) => el.scrollIntoView(),
  aviso: () => {},
});

export const useExperiencia = () => useContext(Contexto);

const SECCIONES: Record<string, [string, string]> = {
  '/actualidad': ['01', 'Actualidad'],
  '/inteligencia-artificial': ['02', 'Inteligencia artificial'],
  '/ezequiel-brunner': ['03', 'Ezequiel Brunner'],
};

type ModoRuta = 'portada' | 'oculto' | 'neuronal' | 'polvo';

export function modoDeRuta(ruta: string): ModoRuta {
  if (ruta === '/') return 'portada';
  if (ruta.startsWith('/actualidad')) return 'oculto';
  if (ruta.startsWith('/inteligencia-artificial')) return 'neuronal';
  return 'polvo';
}

/** la portada de la tarjeta tocada, para expandirla hasta la nota */
let flip: { rect: DOMRect; html: string } | null = null;

export default function Experiencia({ children }: { children: ReactNode }) {
  const ruta = usePathname();
  const router = useRouter();
  const [estado, setEstado] = useState<{ escenario: Escenario | null; calidad: Calidad | null; listo: boolean }>({ escenario: null, calidad: null, listo: false });
  const lenisRef = useRef<Lenis | null>(null);
  const primera = useRef(true);
  const salidaPendiente = useRef(false);
  const avisoTimer = useRef(0);

  // ---------------------------------------------------------------- montaje
  useEffect(() => {
    const html = document.documentElement;
    const calidad = detectarCalidad();
    const lienzo = document.getElementById('lienzo') as HTMLCanvasElement | null;
    let escenario: Escenario | null = null;
    if (calidad.webgl && lienzo) {
      try {
        escenario = new Escenario(lienzo, calidad);
      } catch (e) {
        console.warn('[experiencia] sin WebGL, se usa la versión estática', e);
        escenario = null;
      }
    }
    if (!escenario) {
      html.classList.add('sin-webgl');
      html.classList.remove('intro');
    }
    if ('share' in navigator) html.classList.add('puede-compartir');

    const lenis = calidad.tactil || calidad.reducido ? null : new Lenis({ lerp: 0.1, smoothWheel: true });
    lenisRef.current = lenis;
    let raf = 0;
    if (lenis) {
      const bucle = (t: number) => {
        lenis.raf(t);
        raf = requestAnimationFrame(bucle);
      };
      raf = requestAnimationFrame(bucle);
    }
    const quitarCursor = activarCursor();
    setEstado({ escenario, calidad, listo: true });

    return () => {
      cancelAnimationFrame(raf);
      lenis?.destroy();
      lenisRef.current = null;
      quitarCursor();
      escenario?.destruir();
      html.classList.remove('sin-webgl', 'intro');
    };
  }, []);

  const desplazarA = useCallback((el: HTMLElement) => {
    const lenis = lenisRef.current;
    if (lenis) lenis.scrollTo(el, { offset: -90 });
    else el.scrollIntoView({ behavior: estado.calidad?.reducido ? 'auto' : 'smooth', block: 'start' });
  }, [estado.calidad]);

  const aviso = useCallback((texto: string) => {
    const el = document.querySelector<HTMLElement>('.aviso');
    if (!el) return;
    el.textContent = texto;
    el.classList.add('ver');
    window.clearTimeout(avisoTimer.current);
    avisoTimer.current = window.setTimeout(() => el.classList.remove('ver'), 2200);
  }, []);

  // ---------------------------------------------------------------- cortina entre secciones e imagen que se expande
  useEffect(() => {
    if (!estado.listo) return;
    const reducido = !!estado.calidad?.reducido;
    const cortina = document.querySelector<HTMLElement>('.cortina');
    const alClic = (ev: MouseEvent) => {
      if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      const objetivo = ev.target as HTMLElement | null;
      const a = objetivo?.closest?.('a');
      if (!a) return;
      const portada = a.closest('[data-flip]')?.querySelector<HTMLElement>('[data-portada]');
      if (portada) flip = { rect: portada.getBoundingClientRect(), html: portada.innerHTML };
      if (reducido || !cortina || a.target || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      const destino = SECCIONES[url.pathname];
      if (!destino || url.pathname === location.pathname) return;
      ev.preventDefault();
      ev.stopPropagation();
      cortina.querySelector('.cortina-num')!.textContent = destino[0];
      cortina.querySelector('.cortina-nombre')!.textContent = destino[1];
      cortina.getAnimations().forEach((x) => x.cancel());
      cortina
        .animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 560, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' })
        .finished.then(() => {
          salidaPendiente.current = true;
          router.push(url.pathname + url.search + url.hash);
        })
        .catch(() => {});
    };
    window.addEventListener('click', alClic, true);
    return () => window.removeEventListener('click', alClic, true);
  }, [estado.listo, estado.calidad, router]);

  // ---------------------------------------------------------------- cada cambio de página
  useEffect(() => {
    if (!estado.listo) return;
    const { escenario, calidad } = estado;
    const modo = modoDeRuta(ruta);
    const esPrimera = primera.current;
    primera.current = false;

    if (escenario) {
      const anterior = escenario.modo;
      if (modo === 'oculto') escenario.setModo('oculto');
      else if (modo === 'neuronal') {
        escenario.setModo('neuronal');
        if (anterior !== 'neuronal') escenario.irA(escenario.neuronal(), esPrimera ? 0.01 : 1.8, { escalonado: 0.7, vuelo: 2.6 });
      } else if (modo === 'polvo') {
        escenario.setModo('polvo');
        if (anterior === 'neuronal' || anterior === 'oculto' || anterior === 'intro' || esPrimera) escenario.irA(escenario.campo(), esPrimera ? 0.01 : 1.6, { escalonado: 0.8, vuelo: 2 });
      }
      // en la portada decide el componente Portada (intro o campo)
    }

    const limpiar: (() => void)[] = [];
    const cuadro = requestAnimationFrame(() => {
      // al cambiar de página el desplazamiento suave arranca de cero, salvo que haya un ancla
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.resize();
        if (location.hash) {
          const destino = document.getElementById(decodeURIComponent(location.hash.slice(1)));
          if (destino) lenis.scrollTo(destino, { offset: -90, immediate: true });
        } else if (!esPrimera) lenis.scrollTo(0, { immediate: true });
      }

      // apariciones
      const elementos = [...document.querySelectorAll<HTMLElement>('.aparece:not(.visto)')];
      if (calidad?.reducido || !('IntersectionObserver' in window)) elementos.forEach((el) => el.classList.add('visto'));
      else {
        const io = new IntersectionObserver(
          (entradas) =>
            entradas.forEach((en) => {
              if (en.isIntersecting) {
                en.target.classList.add('visto');
                io.unobserve(en.target);
              }
            }),
          { rootMargin: '0px 0px -10% 0px' },
        );
        elementos.forEach((el) => io.observe(el));
        limpiar.push(() => io.disconnect());
      }

      // la imagen de la tarjeta se expande hasta la cabecera de la nota
      const destinoFlip = document.querySelector<HTMLElement>('[data-portada-destino]');
      if (flip && destinoFlip && !calidad?.reducido) {
        const final = destinoFlip.getBoundingClientRect();
        const capa = document.createElement('div');
        capa.className = 'flip';
        capa.innerHTML = flip.html;
        Object.assign(capa.style, { left: `${flip.rect.left}px`, top: `${flip.rect.top}px`, width: `${flip.rect.width}px`, height: `${flip.rect.height}px` });
        document.body.appendChild(capa);
        destinoFlip.style.visibility = 'hidden';
        gsap.to(capa, {
          left: final.left, top: final.top, width: final.width, height: final.height, duration: 0.9, ease: 'expo.inOut',
          onComplete: () => {
            destinoFlip.style.visibility = '';
            capa.remove();
          },
        });
      }
      flip = null;

      // la cortina se va
      const cortina = document.querySelector<HTMLElement>('.cortina');
      if (salidaPendiente.current && cortina) {
        salidaPendiente.current = false;
        cortina
          .animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: 620, delay: 60, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' })
          .finished.then(() => cortina.getAnimations().forEach((x) => x.cancel()))
          .catch(() => {});
      }
    });

    document.querySelector('.hoja')?.classList.remove('abierta');
    return () => {
      cancelAnimationFrame(cuadro);
      limpiar.forEach((fn) => fn());
    };
  }, [ruta, estado]);

  const valor = useMemo<ContextoExperiencia>(() => ({ ...estado, desplazarA, aviso }), [estado, desplazarA, aviso]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
