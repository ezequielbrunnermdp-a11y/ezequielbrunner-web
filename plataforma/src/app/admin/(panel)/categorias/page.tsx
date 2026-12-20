import type { Metadata } from 'next';
import EditorColeccion from '@/componentes/admin/EditorColeccion';
import { COLECCIONES } from '@/lib/admin/colecciones';
import { exigirAdmin } from '@/lib/admin/sesion';

export const metadata: Metadata = { title: 'Categorías' };

export default async function Categorias() {
  const { db } = await exigirAdmin();
  const { data } = await db.from('categorias').select('*').order('orden');
  return (
    <div>
      <header className="pagina-panel__cabeza">
        <div>
          <p className="pagina-panel__rotulo">Novedades IA</p>
          <h1>Categorías</h1>
        </div>
      </header>
      <EditorColeccion c={COLECCIONES.categorias} filas={data ?? []} />
    </div>
  );
}
