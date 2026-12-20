import type { ReactNode } from 'react';
import Revelar from '@/componentes/Revelar';

// Se vuelve a montar en cada navegación: entrada suave de la página y observador de apariciones.
export default function Plantilla({ children }: { children: ReactNode }) {
  return (
    <div className="entrada-pagina">
      {children}
      <Revelar />
    </div>
  );
}
