import type { Metadata } from 'next';
import Link from 'next/link';
import EditorNota, { NOTA_VACIA } from '@/componentes/admin/EditorNota';
import { exigirAdmin } from '@/lib/admin/sesion';
import type { Categoria } from '@/lib/tipos';

export const metadata: Metadata = { title: 'Nueva nota' };

export default async function NuevaNota() {
  const { db } = await exigirAdmin();
  const { data } = await db.from('categorias').select('slug,nombre,descripcion,orden').order('orden');
  return (
    <div>
      <header className="pagina-panel__cabeza">
        <div>
          <p className="pagina-panel__rotulo">
            <Link href="/admin/novedades">Novedades IA</Link>
          </p>
          <h1>Nueva nota</h1>
        </div>
      </header>
      <EditorNota nota={NOTA_VACIA} categorias={(data ?? []) as Categoria[]} />
    </div>
  );
}
