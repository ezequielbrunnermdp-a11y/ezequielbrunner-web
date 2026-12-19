'use client';
// Piezas interactivas chicas: filtros y búsqueda, tiras horizontales, barra de lectura,
// copiar cita o enlace, compartir, subnavegación y profundidad de la trayectoria.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { normalizarBusqueda } from '@/lib/formato';
import { useExperiencia } from './Experiencia';
import { Buscar, Copiar, Derecha, Izquierda } from './Iconos';

// ---------------------------------------------------------------- filtros + búsqueda
interface PropsFiltrable {
  /** id del contenedor con los elementos a filtrar */
  objetivo: string;
  /** selector de cada elemento; cada uno lleva data-tema="a|b" y data-texto */
  item: string;
  chips: { valor: string; etiqueta: string }[];
  etiqueta: string;
  buscador?: { placeholder: string } | null;
  clase?: string;
  claseChips?: string;
  extra?: ReactNode;
}

export function Filtrable({ objetivo, item, chips, etiqueta, buscador, clase = 'herramientas', claseChips = 'chips', extra }: PropsFiltrable) {
  const todos = chips[0]?.valor ?? 'todo';
  const [filtro, setFiltro] = useState(todos);
  const [consulta, setConsulta] = useState('');
  const [vacio, setVacio] = useState(false);

  useEffect(() => {
    const caja = document.getElementById(objetivo);
    if (!caja) return;
    const q = normalizarBusqueda(consulta);
    let visibles = 0;
    const elementos = caja.querySelectorAll<HTMLElement>(item);
    elementos.forEach((el) => {
      const temas = (el.dataset.tema ?? '').split('|');
      const ok = (filtro === todos || temas.includes(filtro)) && (!q || normalizarBusqueda(el.dataset.texto ?? '').includes(q));
      el.hidden = !ok;
      if (ok) visibles++;
    });
    setVacio(elementos.length > 0 && visibles === 0);
  }, [filtro, consulta, objetivo, item, todos]);

  const chipsUI = (
    <div className={claseChips} role="group" aria-label={etiqueta}>
      {chips.map((c) => (
        <button key={c.valor} type="button" className="chip" aria-pressed={filtro === c.valor} onClick={() => setFiltro(c.valor)}>
          {c.etiqueta}
        </button>
      ))}
    </div>
  );

  return (
    <>
      {buscador || extra ? (
        <div className={clase}>
          {chipsUI}
          {extra}
          {buscador ? (
            <label className="buscador">
              <Buscar />
              <span className="sr">Buscar</span>
              <input type="search" placeholder={buscador.placeholder} autoComplete="off" value={consulta} onChange={(e) => setConsulta(e.target.value)} />
            </label>
          ) : null}
        </div>
      ) : (
        chipsUI
      )}
      {vacio ? <p className="sin-resultados">No hay resultados con ese filtro.</p> : null}
    </>
  );
}

// ---------------------------------------------------------------- tiras horizontales
export function ControlesTira({ objetivo }: { objetivo: string }) {
  const { calidad } = useExperiencia();
  const mover = (dir: number) => {
    const tira = document.getElementById(objetivo);
    tira?.scrollBy({ left: dir * tira.clientWidth * 0.8, behavior: calidad?.reducido ? 'auto' : 'smooth' });
  };
  useEffect(() => {
    const tira = document.getElementById(objetivo);
    if (!tira) return;
    const tecla = (ev: KeyboardEvent) => {
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        ev.preventDefault();
        tira.scrollBy({ left: (ev.key === 'ArrowRight' ? 1 : -1) * tira.clientWidth * 0.8, behavior: 'smooth' });
      }
    };
    tira.addEventListener('keydown', tecla);
    return () => tira.removeEventListener('keydown', tecla);
  }, [objetivo]);
  return (
    <div className="controles">
      <button type="button" aria-label="Anterior" onClick={() => mover(-1)}>
        <Izquierda />
      </button>
      <button type="button" aria-label="Siguiente" onClick={() => mover(1)}>
        <Derecha />
      </button>
    </div>
  );
}

// ---------------------------------------------------------------- barra de progreso de lectura
export function ProgresoLectura() {
  useEffect(() => {
    const barra = document.querySelector<HTMLElement>('.progreso');
    if (!barra) return;
    const alDesplazar = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      barra.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    };
    addEventListener('scroll', alDesplazar, { passive: true });
    alDesplazar();
    return () => {
      removeEventListener('scroll', alDesplazar);
      barra.style.transform = 'scaleX(0)';
    };
  }, []);
  return null;
}

// ---------------------------------------------------------------- copiar
export function BotonCopiar({ texto, mensaje, children, clase = 'mini' }: { texto: string; mensaje: string; children: ReactNode; clase?: string }) {
  const { aviso } = useExperiencia();
  return (
    <button
      type="button"
      className={clase}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texto);
          aviso(mensaje);
        } catch {
          aviso('No se pudo copiar: seleccioná el texto y copialo');
        }
      }}
    >
      {children}
    </button>
  );
}

export function Compartir({ titulo, url }: { titulo: string; url: string }) {
  const { aviso } = useExperiencia();
  const enc = encodeURIComponent;
  return (
    <div className="compartir">
      <button
        type="button"
        className="nativo"
        onClick={() => navigator.share?.({ title: titulo, url }).catch(() => {})}
      >
        Compartir
      </button>
      <a href={`https://wa.me/?text=${enc(`${titulo} ${url}`)}`} target="_blank" rel="noopener noreferrer">
        WhatsApp
      </a>
      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`} target="_blank" rel="noopener noreferrer">
        LinkedIn
      </a>
      <a href={`https://twitter.com/intent/tweet?text=${enc(titulo)}&url=${enc(url)}`} target="_blank" rel="noopener noreferrer">
        X
      </a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`} target="_blank" rel="noopener noreferrer">
        Facebook
      </a>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            aviso('Enlace copiado');
          } catch {
            aviso('No se pudo copiar el enlace');
          }
        }}
      >
        <Copiar /> Copiar enlace
      </button>
    </div>
  );
}

// ---------------------------------------------------------------- subnavegación de la sección 03
export function Subnav({ secciones }: { secciones: [string, string][] }) {
  const { desplazarA } = useExperiencia();
  const [activa, setActiva] = useState<string | null>(null);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entradas) => entradas.forEach((en) => en.isIntersecting && setActiva(en.target.id)),
      { rootMargin: '-40% 0px -55% 0px' },
    );
    secciones.forEach(([id]) => {
      const s = document.getElementById(id);
      if (s) io.observe(s);
    });
    return () => io.disconnect();
  }, [secciones]);
  return (
    <nav className="subnav ancho" aria-label="En esta sección">
      {secciones.map(([id, nombre]) => (
        <a
          key={id}
          href={`#${id}`}
          className={activa === id ? 'activo' : undefined}
          onClick={(e) => {
            const destino = document.getElementById(id);
            if (!destino) return;
            e.preventDefault();
            desplazarA(destino);
            history.replaceState(null, '', `#${id}`);
          }}
        >
          {nombre}
        </a>
      ))}
    </nav>
  );
}

// ---------------------------------------------------------------- profundidad de la trayectoria
export function ProfundidadTrayectoria() {
  const { calidad } = useExperiencia();
  useEffect(() => {
    if (calidad?.reducido) return;
    const hitos = [...document.querySelectorAll<HTMLElement>('.hito')];
    const alDesplazar = () => {
      const centro = innerHeight * 0.5;
      hitos.forEach((h) => {
        const r = h.getBoundingClientRect();
        h.classList.toggle('lejos', Math.abs(r.top + r.height / 2 - centro) / innerHeight > 0.42);
      });
    };
    addEventListener('scroll', alDesplazar, { passive: true });
    alDesplazar();
    return () => {
      removeEventListener('scroll', alDesplazar);
      hitos.forEach((h) => h.classList.remove('lejos'));
    };
  }, [calidad]);
  return null;
}

// ---------------------------------------------------------------- vista previa al pasar por el índice
export function VistaPreviaIndice({ previas }: { previas: Record<string, string> }) {
  const vista = useRef<HTMLDivElement>(null);
  const { calidad } = useExperiencia();
  useEffect(() => {
    const caja = vista.current;
    if (!caja || !calidad || calidad.tactil) return;
    const filas = [...document.querySelectorAll<HTMLElement>('[data-vista-previa]')];
    const entrar = (ev: Event) => {
      caja.innerHTML = previas[(ev.currentTarget as HTMLElement).dataset.vistaPrevia ?? ''] ?? '';
      caja.classList.add('ver');
    };
    const salir = () => caja.classList.remove('ver');
    filas.forEach((f) => {
      f.addEventListener('pointerenter', entrar);
      f.addEventListener('pointerleave', salir);
    });
    const mover = (ev: PointerEvent) => {
      caja.style.left = `${ev.clientX}px`;
      caja.style.top = `${ev.clientY}px`;
    };
    addEventListener('pointermove', mover, { passive: true });
    return () => {
      filas.forEach((f) => {
        f.removeEventListener('pointerenter', entrar);
        f.removeEventListener('pointerleave', salir);
      });
      removeEventListener('pointermove', mover);
    };
  }, [previas, calidad]);
  return <div className="indice-vista" aria-hidden="true" ref={vista} />;
}
