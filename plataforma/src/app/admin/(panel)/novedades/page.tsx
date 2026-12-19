// Lista de notas de Novedades IA, con filtro por estado y búsqueda.
import type { Metadata } from 'next';
import Link from 'next/link';
import { exigirAdmin } from '@/lib/admin/sesion';
import { fechaHoraArgentina, haceCuanto } from '@/lib/formato';

export const metadata: Metadata = { title: 'Novedades IA' };

const ESTADOS: Record<string, string> = { borrador: 'Borrador', programado: 'Programada', publicado: 'Publicada' };
const AVISOS: Record<string, string> = { eliminada: 'La nota se eliminó.' };

export default async function ListaNotas({ searchParams }: { searchParams: Promise<{ estado?: string; q?: string; ok?: string }> }) {
  const { db } = await exigirAdmin();
  const { estado, q, ok } = await searchParams;
  let consulta = db.from('articulos').select('id,slug,titulo,tipo,estado,destacado,publicado_en,actualizado_en,categoria').order('actualizado_en', { ascending: false }).limit(300);
  if (estado && ESTADOS[estado]) consulta = consulta.eq('estado', estado);
  if (q) consulta = consulta.ilike('titulo', `%${q.replace(/[%_,()]/g, ' ').slice(0, 80)}%`);
  const { data: notas, error } = await consulta;

  return (
    <div>
      <header className="pagina-panel__cabeza">
        <div>
          <p className="pagina-panel__rotulo">Contenido</p>
          <h1>Novedades IA</h1>
        </div>
        <Link href="/admin/novedades/nueva" className="btn btn--lleno">
          Nueva nota
        </Link>
      </header>
      {ok && AVISOS[ok] ? (
        <p className="aviso" data-tipo="ok" role="status">
          {AVISOS[ok]}
        </p>
      ) : null}

      <form className="filtros-panel" role="search">
        <input type="search" name="q" defaultValue={q ?? ''} placeholder="Buscar por título" aria-label="Buscar por título" />
        <select name="estado" defaultValue={estado ?? ''} aria-label="Estado">
          <option value="">Todos los estados</option>
          <option value="publicado">Publicadas</option>
          <option value="programado">Programadas</option>
          <option value="borrador">Borradores</option>
        </select>
        <button type="submit" className="btn btn--linea">
          Filtrar
        </button>
      </form>

      {error ? <p className="aviso" data-tipo="error">No se pudieron leer las notas: {error.message}</p> : null}
      {notas?.length ? (
        <ul className="lista-panel lista-panel--notas" role="list">
          {notas.map((n) => (
            <li key={n.id}>
              <Link href={`/admin/novedades/${n.id}`}>
                <span className="lista-panel__titulo">
                  {n.destacado ? <span className="chip chip--principal">Principal</span> : null}
                  {n.titulo}
                </span>
                <span className="lista-panel__meta">
                  <span className="chip" data-estado={n.estado}>
                    {ESTADOS[n.estado] ?? n.estado}
                  </span>
                  {n.estado === 'programado' && n.publicado_en ? `para el ${fechaHoraArgentina(n.publicado_en)}` : `editada ${haceCuanto(n.actualizado_en)}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="vacio-panel">{q || estado ? 'No hay notas con ese filtro.' : 'Todavía no hay notas. Empezá con «Nueva nota» o desde una sugerencia.'}</p>
      )}
    </div>
  );
}
