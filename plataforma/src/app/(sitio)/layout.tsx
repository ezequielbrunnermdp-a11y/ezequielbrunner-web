import type { ReactNode } from 'react';
import Cabecera from '@/componentes/Cabecera';
import Pie from '@/componentes/Pie';
import Revelar from '@/componentes/Revelar';
import Transiciones from '@/componentes/Transiciones';
import Visitas from '@/componentes/Visitas';
import { obtenerPerfil } from '@/lib/contenido';
import '@/estilos/editorial.css';

export default async function LayoutSitio({ children }: { children: ReactNode }) {
  const perfil = await obtenerPerfil();
  return (
    <>
      <a href="#contenido" className="saltar">
        Saltar al contenido
      </a>
      <Cabecera nombre={perfil.nombre} />
      <main id="contenido">{children}</main>
      <Pie perfil={perfil} />
      <Revelar />
      <Transiciones />
      <Visitas />
    </>
  );
}
