// Direcciones que no existen fuera de las secciones (la página lleva su propia cabecera y pie).
import Cabecera from '@/componentes/Cabecera';
import Pie from '@/componentes/Pie';
import { obtenerPerfil } from '@/lib/contenido';
import VistaNoEncontrada from '@/vistas/VistaNoEncontrada';
import '@/estilos/editorial.css';

export const metadata = { title: 'Página no encontrada', robots: { index: false } };

export default async function NoEncontradaGlobal() {
  const perfil = await obtenerPerfil();
  return (
    <>
      <Cabecera nombre={perfil.nombre} />
      <main id="contenido">
        <VistaNoEncontrada />
      </main>
      <Pie perfil={perfil} />
    </>
  );
}
