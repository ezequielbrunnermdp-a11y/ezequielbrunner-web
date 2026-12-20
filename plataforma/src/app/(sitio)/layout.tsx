import type { ReactNode } from 'react';
import Cabecera from '@/componentes/Cabecera';
import Pie from '@/componentes/Pie';

export default function LayoutSitio({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <Cabecera />
      <main id="contenido" tabIndex={-1}>
        {children}
      </main>
      <Pie />
    </>
  );
}
