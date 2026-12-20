// Vista previa estática del sitio: las mismas vistas, componentes, estilos y contenido
// (content/*.json) que la versión en Next.js, en una sola página que no necesita servidor.
// Lo que depende del servidor (panel, búsqueda en la base, RSS, imágenes para compartir) no está.
import { useLayoutEffect, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import '@/estilos/base.css';
import '@/estilos/editorial.css';
import '@/estilos/inicio.css';
import Cabecera from '@/componentes/Cabecera';
import Pie from '@/componentes/Pie';
import Revelar from '@/componentes/Revelar';
import { SITIO_URL } from '@/lib/config';
import { obtenerBiblioteca } from '@/lib/contenido';
import { hoyEnArgentina } from '@/lib/formato';
import { markdownAHtml } from '@/lib/markdown';
import { aResumen, relacionados, rutaArticulo } from '@/lib/novedades';
import type { Biblioteca } from '@/lib/tipos';
import VistaArticulo from '@/vistas/VistaArticulo';
import VistaInicio from '@/vistas/VistaInicio';
import VistaNoEncontrada from '@/vistas/VistaNoEncontrada';
import VistaNovedades from '@/vistas/VistaNovedades';
import VistaPrivacidad from '@/vistas/VistaPrivacidad';
import VistaPublicacion from '@/vistas/VistaPublicacion';
import VistaSobreMi from '@/vistas/VistaSobreMi';
import { ContextoRuta, leerEstado, suscribir, tomarAncla } from './navegacion';

function vistaDe(ruta: string, b: Biblioteca) {
  const notas = b.articulos.map(aResumen);
  if (ruta === '/') return <VistaInicio biblioteca={b} notas={notas} />;
  if (ruta === '/sobre-mi') return <VistaSobreMi biblioteca={b} />;
  if (ruta === '/privacidad') return <VistaPrivacidad email={b.perfil.enlaces.email} />;
  if (ruta === '/novedades-ia') {
    const doctrina = b.publicaciones.filter((p) => p.tipo !== 'opinion' && p.etiquetas.some((e) => /IA|inteligencia|algor/i.test(e)));
    return <VistaNovedades notas={notas} categorias={b.categorias} categoria={null} doctrina={doctrina} hoy={hoyEnArgentina()} />;
  }
  const enCategoria = ruta.match(/^\/novedades-ia\/categoria\/([^/]+)$/);
  if (enCategoria) {
    const categoria = b.categorias.find((c) => c.slug === enCategoria[1]);
    if (categoria) {
      const propias = b.articulos.filter((a) => a.categoria === categoria.slug).map(aResumen);
      return <VistaNovedades notas={propias} categorias={b.categorias} categoria={categoria} doctrina={[]} hoy={hoyEnArgentina()} />;
    }
  }
  const enNota = ruta.match(/^\/novedades-ia\/([^/]+)$/);
  const nota = enNota && b.articulos.find((a) => a.slug === enNota[1]);
  if (nota) {
    return (
      <VistaArticulo
        articulo={nota}
        html={markdownAHtml(nota.cuerpo)}
        categorias={b.categorias}
        relacionadas={relacionados(nota, b.articulos).map(aResumen)}
        url={`${SITIO_URL}${rutaArticulo(nota)}`}
        perfil={b.perfil}
      />
    );
  }
  const enObra = ruta.match(/^\/publicaciones\/([^/]+)$/);
  const obra = enObra && b.publicaciones.find((p) => p.slug === enObra[1]);
  if (obra) return <VistaPublicacion publicacion={obra} autor={b.perfil.nombre} />;
  return <VistaNoEncontrada />;
}

const menosMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function Sitio({ biblioteca }: { biblioteca: Biblioteca }) {
  const { ruta, vuelta } = useSyncExternalStore(suscribir, leerEstado);

  // como en el sitio: cada página nueva empieza arriba, salvo que el enlace lleve a una sección
  useLayoutEffect(() => {
    if (vuelta === 0) return;
    const ancla = tomarAncla();
    const destino = ancla ? document.getElementById(ancla) : null;
    if (destino) requestAnimationFrame(() => destino.scrollIntoView({ behavior: menosMovimiento() ? 'auto' : 'smooth' }));
    else window.scrollTo(0, 0);
  }, [ruta, vuelta]);

  return (
    <ContextoRuta.Provider value={ruta}>
      <a href="#contenido" className="saltar">
        Saltar al contenido
      </a>
      <Cabecera nombre={biblioteca.perfil.nombre} />
      <main id="contenido" key={ruta}>
        {vistaDe(ruta, biblioteca)}
      </main>
      <Pie perfil={biblioteca.perfil} />
      <Revelar />
    </ContextoRuta.Provider>
  );
}

// las anclas dentro de la misma página (índice de capítulos, «saltar al contenido») bajan
// hasta la sección sin tocar la dirección, que acá indica la página
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as Element | null)?.closest?.('a[href^="#"]:not([data-ruta])');
  const id = a ? decodeURIComponent(a.getAttribute('href')!.slice(1)) : '';
  const destino = id ? document.getElementById(id) : null;
  if (!destino) return;
  e.preventDefault();
  destino.scrollIntoView({ behavior: menosMovimiento() ? 'auto' : 'smooth' });
  if (destino.id === 'contenido') {
    destino.tabIndex = -1;
    destino.focus({ preventScroll: true });
  }
});

obtenerBiblioteca().then((biblioteca) => {
  createRoot(document.getElementById('raiz')!).render(<Sitio biblioteca={biblioteca} />);
});
