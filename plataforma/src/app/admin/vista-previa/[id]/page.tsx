// Vista previa de una nota tal como se verá en el sitio, aunque sea un borrador.
// Solo para administradores; no se indexa ni se guarda en caché.
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Cabecera from '@/componentes/Cabecera';
import Pie from '@/componentes/Pie';
import { exigirAdmin } from '@/lib/admin/sesion';
import { SITIO_URL } from '@/lib/config';
import { aArticulo, COLUMNAS_ARTICULO, obtenerArticulos, obtenerCategorias, obtenerPerfil } from '@/lib/contenido';
import { markdownAHtml } from '@/lib/markdown';
import { aResumen, relacionados, rutaArticulo } from '@/lib/novedades';
import VistaArticulo from '@/vistas/VistaArticulo';
import '@/estilos/editorial.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Vista previa', robots: { index: false, follow: false } };

export default async function VistaPrevia({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { db } = await exigirAdmin();
  const { data: fila } = await db.from('articulos').select(COLUMNAS_ARTICULO).eq('id', id).maybeSingle();
  if (!fila) notFound();
  const a = aArticulo(fila as Record<string, unknown>);
  const [todas, categorias, perfil] = await Promise.all([obtenerArticulos(), obtenerCategorias(), obtenerPerfil()]);
  return (
    <div className="vista-previa" data-tema="papel">
      <div className="vista-previa__barra">
        <Link href={`/admin/novedades/${id}`} className="btn btn--lleno">
          Volver a editar
        </Link>
      </div>
      <Cabecera nombre={perfil.nombre} />
      <main id="contenido">
        <VistaArticulo
          articulo={a}
          html={markdownAHtml(a.cuerpo)}
          categorias={categorias}
          relacionadas={relacionados(a, todas).map(aResumen)}
          url={`${SITIO_URL}${rutaArticulo(a)}`}
          perfil={perfil}
          vistaPrevia={a.estado !== 'publicado'}
        />
      </main>
      <Pie perfil={perfil} />
    </div>
  );
}
