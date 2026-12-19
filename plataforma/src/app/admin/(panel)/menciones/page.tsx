import type { Metadata } from 'next';
import EditorColeccion from '@/componentes/admin/EditorColeccion';
import { COLECCIONES } from '@/lib/admin/colecciones';
import { exigirAdmin } from '@/lib/admin/sesion';

export const metadata: Metadata = { title: 'Menciones y prensa' };

export default async function Menciones() {
  const { db } = await exigirAdmin();
  const [{ data: menciones }, { data: prensa }] = await Promise.all([
    db.from('menciones').select('*').order('fecha', { ascending: false, nullsFirst: false }),
    db.from('prensa').select('*').order('fecha', { ascending: false, nullsFirst: false }),
  ]);
  return (
    <div>
      <header className="pagina-panel__cabeza">
        <div>
          <p className="pagina-panel__rotulo">Sobre mí</p>
          <h1>Menciones y prensa</h1>
        </div>
      </header>
      <EditorColeccion c={COLECCIONES.menciones} filas={menciones ?? []} />
      <EditorColeccion c={COLECCIONES.prensa} filas={prensa ?? []} />
    </div>
  );
}
