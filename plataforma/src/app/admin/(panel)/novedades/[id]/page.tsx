import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { eliminarArticulo } from '@/app/admin/acciones';
import BotonEliminar from '@/componentes/admin/BotonEliminar';
import EditorNota from '@/componentes/admin/EditorNota';
import { exigirAdmin } from '@/lib/admin/sesion';
import { aArticulo, COLUMNAS_ARTICULO } from '@/lib/contenido';
import { rutaArticulo } from '@/lib/novedades';
import type { Categoria } from '@/lib/tipos';

export const metadata: Metadata = { title: 'Editar nota' };

const AVISOS: Record<string, string> = {
  creada: 'Nota creada. Seguí editando o mirá la vista previa.',
  'desde-sugerencia': 'Borrador creado desde la sugerencia, con la fuente ya cargada. Reescribí el título y escribí tu nota.',
  ia: 'Borrador preparado con asistencia de IA. Revisalo entero, verificá cada dato en la fuente y agregá tu análisis antes de publicar.',
};

export default async function EditarNota({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const { id } = await params;
  const { ok } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { db } = await exigirAdmin();
  const [{ data: fila }, { data: categorias }] = await Promise.all([
    db.from('articulos').select(COLUMNAS_ARTICULO).eq('id', id).maybeSingle(),
    db.from('categorias').select('slug,nombre,descripcion,orden').order('orden'),
  ]);
  if (!fila) notFound();
  const nota = aArticulo(fila as Record<string, unknown>);
  const visible = nota.estado === 'publicado' || (nota.estado === 'programado' && nota.publicadoEn && new Date(nota.publicadoEn) <= new Date());

  return (
    <div>
      <header className="pagina-panel__cabeza">
        <div>
          <p className="pagina-panel__rotulo">
            <Link href="/admin/novedades">Novedades IA</Link>
          </p>
          <h1>Editar nota</h1>
        </div>
        <div className="pagina-panel__botones">
          <Link href={`/admin/vista-previa/${id}`} className="btn btn--linea">
            Vista previa
          </Link>
          {visible ? (
            <a href={rutaArticulo(nota)} className="btn btn--texto" target="_blank" rel="noopener noreferrer">
              Ver publicada
            </a>
          ) : null}
        </div>
      </header>
      {ok && AVISOS[ok] ? (
        <p className="aviso" data-tipo={ok === 'ia' ? 'atencion' : 'ok'} role="status">
          {AVISOS[ok]}
        </p>
      ) : null}
      <EditorNota nota={nota} categorias={(categorias ?? []) as Categoria[]} />
      <form action={eliminarArticulo} className="zona-peligro">
        <input type="hidden" name="id" value={id} />
        <p>Eliminar la nota la saca del sitio y no se puede deshacer. Para ocultarla, pasala a borrador.</p>
        <BotonEliminar pregunta={`¿Eliminar «${nota.titulo}»? No se puede deshacer.`}>Eliminar nota</BotonEliminar>
      </form>
    </div>
  );
}
