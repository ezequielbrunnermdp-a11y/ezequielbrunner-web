import Link from 'next/link';
import Cabecera from '@/componentes/Cabecera';
import Pie from '@/componentes/Pie';

export const metadata = { title: 'Página no encontrada', robots: { index: false } };

export default function NoEncontrada() {
  return (
    <>
      <Cabecera />
      <main id="contenido" className="no-encontrada oscuro">
        <div className="contenedor">
          <p className="etiqueta">Error 404</p>
          <h1 className="titular-xl">Esta página no existe.</h1>
          <p className="entrada">Puede que el enlace haya cambiado con el rediseño del sitio.</p>
          <Link className="boton boton--claro" href="/">
            Ir al inicio
          </Link>
        </div>
      </main>
      <Pie />
    </>
  );
}
