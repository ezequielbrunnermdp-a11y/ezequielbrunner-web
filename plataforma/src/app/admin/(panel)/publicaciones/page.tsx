import type { Metadata } from 'next';
import EditorColeccion from '@/componentes/admin/EditorColeccion';
import { COLECCIONES } from '@/lib/admin/colecciones';
import { exigirAdmin } from '@/lib/admin/sesion';

export const metadata: Metadata = { title: 'Publicaciones' };

export default async function Publicaciones() {
  const { db } = await exigirAdmin();
  const { data } = await db.from('publicaciones').select('*').order('fecha', { ascending: false, nullsFirst: false });
  return (
    <div>
      <header className="pagina-panel__cabeza">
        <div>
          <p className="pagina-panel__rotulo">Sobre mí · Derecho</p>
          <h1>Publicaciones</h1>
        </div>
      </header>
      <p className="pagina-panel__intro">Para subir un PDF de doctrina, abrí la publicación y usá «Subir PDF». El sitio muestra el botón de descarga y la cita lista para copiar.</p>
      <EditorColeccion c={COLECCIONES.publicaciones} filas={data ?? []} />
    </div>
  );
}
