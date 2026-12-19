import type { ReactNode } from 'react';
import Analitica from '@/componentes/Analitica';
import Experiencia from '@/componentes/Experiencia';
import JsonLd from '@/componentes/JsonLd';
import Menu from '@/componentes/Menu';
import Pie from '@/componentes/Pie';
import { obtenerPerfil } from '@/lib/contenido';
import { grafo, persona, sitio } from '@/lib/seo';

export default async function LayoutSitio({ children }: { children: ReactNode }) {
  const perfil = await obtenerPerfil();
  return (
    <>
      <canvas id="lienzo" aria-hidden="true" />
      <a className="saltar" href="#app">
        Saltar al contenido
      </a>
      <Menu email={perfil.enlaces.email} linkedin={perfil.enlaces.linkedin} />
      <Experiencia>
        <main id="app" tabIndex={-1}>
          {children}
        </main>
        <Pie perfil={perfil} />
      </Experiencia>
      <div className="cortina" aria-hidden="true">
        <div className="cortina-texto">
          <span className="cortina-num" />
          <span className="cortina-nombre" />
        </div>
      </div>
      <div className="progreso" aria-hidden="true" />
      <div className="aviso" role="status" aria-live="polite" />
      <Analitica />
      <JsonLd datos={grafo(persona(perfil), sitio(perfil))} />
    </>
  );
}
