// Iconos de línea propios (1,5 px), dibujados a mano para este sitio.
import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { titulo?: string };

function Base({ titulo, children, className, ...resto }: P & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 16 16" className={['icono', className].filter(Boolean).join(' ')} aria-hidden={titulo ? undefined : true} role={titulo ? 'img' : undefined} focusable="false" {...resto}>
      {titulo ? <title>{titulo}</title> : null}
      {children}
    </svg>
  );
}

export const FlechaDerecha = (p: P) => (
  <Base {...p} className={['flecha-derecha', p.className].filter(Boolean).join(' ')}>
    <path d="M2.5 8h11M9.5 4l4 4-4 4" />
  </Base>
);

export const FlechaAfuera = (p: P) => (
  <Base {...p} className={['flecha-afuera', p.className].filter(Boolean).join(' ')}>
    <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
  </Base>
);

export const FlechaIzquierda = (p: P) => (
  <Base {...p}>
    <path d="M13.5 8h-11M6.5 4l-4 4 4 4" />
  </Base>
);

export const Buscar = (p: P) => (
  <Base {...p}>
    <circle cx="7" cy="7" r="4.5" />
    <path d="M10.4 10.4l3.6 3.6" />
  </Base>
);

export const Cerrar = (p: P) => (
  <Base {...p}>
    <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
  </Base>
);

export const Copiar = (p: P) => (
  <Base {...p}>
    <rect x="5.5" y="5.5" width="8" height="8" rx="1" />
    <path d="M10.5 3.5v-1a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h1" />
  </Base>
);

export const Hecho = (p: P) => (
  <Base {...p}>
    <path d="M3 8.5l3 3 7-7" />
  </Base>
);

export const Compartir = (p: P) => (
  <Base {...p}>
    <path d="M8 10V2.5M5 5.5l3-3 3 3" />
    <path d="M4.5 8h-1a1 1 0 0 0-1 1v4.5a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1h-1" />
  </Base>
);

export const Enlace = (p: P) => (
  <Base {...p}>
    <path d="M6.8 9.2a2.6 2.6 0 0 0 3.7 0l2.2-2.2a2.6 2.6 0 0 0-3.7-3.7l-.9.9" />
    <path d="M9.2 6.8a2.6 2.6 0 0 0-3.7 0L3.3 9a2.6 2.6 0 0 0 3.7 3.7l.9-.9" />
  </Base>
);

export const Documento = (p: P) => (
  <Base {...p}>
    <path d="M9.5 1.5h-5a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-9z" />
    <path d="M9.5 1.5v3h3M5.5 8.5h5M5.5 11h5" />
  </Base>
);

export const Reproducir = (p: P) => (
  <Base {...p}>
    <path d="M5 3.2v9.6L13 8z" />
  </Base>
);

export const Correo = (p: P) => (
  <Base {...p}>
    <rect x="1.5" y="3" width="13" height="10" rx="1" />
    <path d="M2 3.8l6 4.7 6-4.7" />
  </Base>
);

/* marcas: trazos simplificados en el mismo estilo de línea */
export const WhatsApp = (p: P) => (
  <Base {...p}>
    <path d="M2.3 13.7l.8-2.8A5.9 5.9 0 1 1 5.2 13z" />
    <path d="M6 5.6c.2-.4.6-.4.8 0l.5 1.1c.1.2 0 .5-.2.7l-.3.3c.4.9 1.1 1.6 2 2l.3-.3c.2-.2.5-.3.7-.2l1.1.5c.4.2.4.6 0 .8-.6.5-1.4.6-2.1.3A5.6 5.6 0 0 1 5.7 7.7c-.3-.7-.2-1.5.3-2.1z" />
  </Base>
);

export const LinkedIn = (p: P) => (
  <Base {...p}>
    <rect x="1.5" y="1.5" width="13" height="13" rx="1.5" />
    <path d="M4.8 7v4.6M4.8 4.6v.1M7.6 11.6V7M7.6 9.2c0-1.4.8-2.2 1.9-2.2s1.7.7 1.7 2v2.6" />
  </Base>
);

export const X = (p: P) => (
  <Base {...p}>
    <path d="M2.5 2.5l11 11M13.5 2.5L9.2 6.8M6.8 9.2l-4.3 4.3" />
  </Base>
);
