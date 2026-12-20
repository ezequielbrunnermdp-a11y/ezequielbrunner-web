import type { Metadata } from 'next';
import JsonLd from '@/componentes/JsonLd';
import { obtenerBiblioteca } from '@/lib/contenido';
import { grafo, migas, paginaPerfil, persona } from '@/lib/seo';
import VistaSobreMi from '@/vistas/VistaSobreMi';
import { IMAGEN_SITIO } from '@/lib/compartir';

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { perfil } = await obtenerBiblioteca();
  const descripcion = `${perfil.rol}, estudiante de Abogacía en la Universidad Kennedy y desarrollador de herramientas de inteligencia artificial. Trayectoria, proyectos, doctrina, publicaciones y menciones.`;
  return {
    title: 'Sobre mí',
    description: descripcion,
    alternates: { canonical: '/sobre-mi' },
    openGraph: { type: 'profile', title: `${perfil.nombre} · Sobre mí`, description: descripcion, url: '/sobre-mi', firstName: 'Ezequiel', lastName: 'Brunner', images: [IMAGEN_SITIO] },
  };
}

export default async function PaginaSobreMi() {
  const biblioteca = await obtenerBiblioteca();
  return (
    <>
      <JsonLd datos={grafo(persona(biblioteca.perfil), paginaPerfil(biblioteca.perfil), migas([{ nombre: 'Inicio', ruta: '/' }, { nombre: 'Sobre mí', ruta: '/sobre-mi' }]))} />
      <VistaSobreMi biblioteca={biblioteca} />
    </>
  );
}
