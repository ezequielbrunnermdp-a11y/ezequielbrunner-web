// Reemplazo de next/link para la vista previa: los enlaces internos cambian la parte
// después del # y la página se dibuja sin recargar.
import type { AnchorHTMLAttributes, MouseEvent, ReactNode, Ref } from 'react';
import { navegar, rutaAHash } from './navegacion';

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string | { pathname?: string; hash?: string };
  children?: ReactNode;
  ref?: Ref<HTMLAnchorElement>;
  prefetch?: boolean | null;
  scroll?: boolean;
  replace?: boolean;
  shallow?: boolean;
};

export default function Link({ href, children, prefetch: _p, scroll: _s, shallow: _sh, replace, onClick, ...resto }: Props) {
  const destino = typeof href === 'string' ? href : `${href.pathname ?? '/'}${href.hash ? `#${href.hash.replace(/^#/, '')}` : ''}`;
  if (!destino.startsWith('/')) {
    return (
      <a href={destino} onClick={onClick} {...resto}>
        {children}
      </a>
    );
  }
  const ruta = destino.split('#')[0].split('?')[0] || '/';
  const alHacerClic = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navegar(destino, replace);
  };
  return (
    <a href={`#${rutaAHash(ruta)}`} data-ruta="" onClick={alHacerClic} {...resto}>
      {children}
    </a>
  );
}
