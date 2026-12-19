// Reemplazo de next/navigation para la vista previa estática (una sola página, sin servidor).
// La dirección va después del #: «#sobre-mi», «#novedades-ia--la-caja-negra-de-la-ia».
// Se usan solo letras, números y guiones para que el enlace se pueda compartir tal cual.
import { createContext, useContext } from 'react';
import { flushSync } from 'react-dom';

const INICIO = 'inicio';

export const rutaAHash = (ruta: string) => (ruta === '/' || ruta === '' ? INICIO : ruta.replace(/^\/+|\/+$/g, '').replace(/\//g, '--'));
export const hashARuta = (hash: string) => {
  const limpio = decodeURIComponent(hash.replace(/^#/, ''));
  return !limpio || limpio === INICIO ? '/' : `/${limpio.replace(/--/g, '/')}`;
};

type Estado = { ruta: string; vuelta: number };
let estado: Estado = { ruta: hashARuta(location.hash), vuelta: 0 };
let anclaPendiente: string | null = null;
const oyentes = new Set<() => void>();

export const leerEstado = () => estado;
export const suscribir = (f: () => void) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};
/** la sección a la que hay que bajar después de mostrar la página (por ejemplo /sobre-mi#publicaciones) */
export const tomarAncla = () => {
  const a = anclaPendiente;
  anclaPendiente = null;
  return a;
};

type Transicion = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> };
// «atrás» dispara popstate y hashchange juntos: la segunda llamada no debe empezar otra transición
let enCamino: string | null = null;

function aplicar() {
  const ruta = hashARuta(location.hash);
  const actual = enCamino ?? estado.ruta;
  if (ruta === actual && anclaPendiente === null) return;
  const cambiar = () => {
    enCamino = null;
    estado = { ruta, vuelta: estado.vuelta + 1 };
    oyentes.forEach((f) => f());
  };
  const doc = document as Document & { startViewTransition?: (cb: () => void) => Transicion };
  // misma transición que el sitio: la página que sale se desvanece y la nueva sube apenas
  if (ruta !== actual && doc.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    enCamino = ruta;
    const t = doc.startViewTransition(() => flushSync(cambiar));
    // si el navegador la saltea (otra navegación encima), la página igual se dibuja
    [t.ready, t.finished, t.updateCallbackDone].forEach((p) => p?.catch(() => {}));
  } else {
    flushSync(cambiar);
  }
}

addEventListener('popstate', aplicar);
addEventListener('hashchange', aplicar);

export function navegar(destino: string, reemplazar = false) {
  const [sinAncla, ancla] = destino.split('#');
  const ruta = (sinAncla || '/').split('?')[0] || '/';
  anclaPendiente = ancla || null;
  const hash = `#${rutaAHash(ruta)}`;
  if (hash !== location.hash) history[reemplazar ? 'replaceState' : 'pushState'](null, '', hash);
  aplicar();
}

export const ContextoRuta = createContext('/');

export const usePathname = () => useContext(ContextoRuta);
export const useSearchParams = () => new URLSearchParams();
export const useParams = () => ({});
export const useRouter = () => ({
  push: (h: string) => navegar(h),
  replace: (h: string) => navegar(h, true),
  back: () => history.back(),
  forward: () => history.forward(),
  refresh: () => {},
  prefetch: () => {},
});
export function notFound(): never {
  throw new Error('NEXT_NOT_FOUND');
}
export function redirect(destino: string): never {
  navegar(destino, true);
  throw new Error('NEXT_REDIRECT');
}
