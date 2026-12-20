// Escritorio del panel: estado de las notas, lo último editado y accesos directos.
import type { Metadata } from 'next';
import Link from 'next/link';
import { exigirAdmin } from '@/lib/admin/sesion';
import { haceCuanto } from '@/lib/formato';

export const metadata: Metadata = { title: 'Inicio' };

const ESTADOS: Record<string, string> = { borrador: 'Borrador', programado: 'Programada', publicado: 'Publicada' };

export default async function Escritorio() {
  const { db, email } = await exigirAdmin();
  const hace7 = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const [notas, recientes, sugerencias, visitas] = await Promise.all([
    db.from('articulos').select('estado'),
    db.from('articulos').select('id,titulo,estado,actualizado_en').order('actualizado_en', { ascending: false }).limit(6),
    db.from('sugerencias').select('id', { count: 'exact', head: true }).eq('estado', 'nueva'),
    db.from('visitas').select('ruta').gte('creada_en', hace7).limit(5000),
  ]);
  const cuenta = (e: string) => (notas.data ?? []).filter((n) => n.estado === e).length;
  const rutas = new Map<string, number>();
  for (const v of visitas.data ?? []) rutas.set(v.ruta, (rutas.get(v.ruta) ?? 0) + 1);
  const masVistas = [...rutas.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <div className="escritorio">
      <header className="pagina-panel__cabeza">
        <div>
          <p className="pagina-panel__rotulo">{email}</p>
          <h1>Escritorio</h1>
        </div>
        <Link href="/admin/novedades/nueva" className="btn btn--lleno">
          Nueva nota
        </Link>
      </header>

      <section className="cifras" aria-label="Notas">
        <Link href="/admin/novedades?estado=publicado">
          <strong>{cuenta('publicado')}</strong>
          <span>Publicadas</span>
        </Link>
        <Link href="/admin/novedades?estado=programado">
          <strong>{cuenta('programado')}</strong>
          <span>Programadas</span>
        </Link>
        <Link href="/admin/novedades?estado=borrador">
          <strong>{cuenta('borrador')}</strong>
          <span>Borradores</span>
        </Link>
        <Link href="/admin/sugerencias">
          <strong>{sugerencias.count ?? 0}</strong>
          <span>Sugerencias nuevas</span>
        </Link>
      </section>

      <div className="escritorio__columnas">
        <section className="tarjeta-panel" aria-labelledby="t-recientes">
          <h2 id="t-recientes">Editadas hace poco</h2>
          {recientes.data?.length ? (
            <ul className="lista-panel" role="list">
              {recientes.data.map((n) => (
                <li key={n.id}>
                  <Link href={`/admin/novedades/${n.id}`}>
                    <span className="lista-panel__titulo">{n.titulo}</span>
                    <span className="lista-panel__meta">
                      <span className="chip" data-estado={n.estado}>
                        {ESTADOS[n.estado] ?? n.estado}
                      </span>
                      {n.actualizado_en ? haceCuanto(n.actualizado_en) : ''}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="vacio-panel">Todavía no hay notas en la base.</p>
          )}
        </section>

        <section className="tarjeta-panel" aria-labelledby="t-visitas">
          <h2 id="t-visitas">Visitas · últimos 7 días</h2>
          {visitas.error ? (
            <p className="vacio-panel">El registro de visitas no está disponible.</p>
          ) : (
            <>
              <p className="cifra-grande">{visitas.data?.length ?? 0}</p>
              {masVistas.length ? (
                <ul className="lista-panel lista-panel--simple" role="list">
                  {masVistas.map(([ruta, n]) => (
                    <li key={ruta}>
                      <span className="lista-panel__titulo">{ruta}</span>
                      <span className="lista-panel__meta">{n}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="vacio-panel">Sin visitas registradas en la semana.</p>
              )}
              <p className="campo__ayuda">Conteo anónimo: sin cookies ni direcciones IP.</p>
            </>
          )}
        </section>
      </div>

      <section className="accesos" aria-label="Accesos">
        <Link href="/admin/biografia">Editar la biografía</Link>
        <Link href="/admin/publicaciones">Publicaciones y PDF</Link>
        <Link href="/admin/menciones">Menciones y prensa</Link>
        <Link href="/admin/categorias">Categorías de Novedades IA</Link>
      </section>
    </div>
  );
}
