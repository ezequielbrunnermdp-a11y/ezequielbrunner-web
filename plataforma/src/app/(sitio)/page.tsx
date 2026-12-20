import type { Metadata, Viewport } from 'next';
import JsonLd from '@/componentes/JsonLd';
import { obtenerBiblioteca } from '@/lib/contenido';
import { aResumen } from '@/lib/novedades';
import { grafo, persona, sitio } from '@/lib/seo';
import VistaInicio from '@/vistas/VistaInicio';
import '@/estilos/inicio.css';

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export const viewport: Viewport = { themeColor: '#0b0b0c' };

export default async function PaginaInicio() {
  const biblioteca = await obtenerBiblioteca();
  const notas = biblioteca.articulos.map(aResumen);
  return (
    <>
      <JsonLd datos={grafo(persona(biblioteca.perfil), sitio(biblioteca.perfil))} />
      <VistaInicio biblioteca={biblioteca} notas={notas} />
    </>
  );
}

