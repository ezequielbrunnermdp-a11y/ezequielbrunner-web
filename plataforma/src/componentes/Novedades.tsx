'use client';
// Portada de Novedades IA con búsqueda y filtro por tipo. Las secciones son páginas propias
// (enlaces reales, indexables); la búsqueda filtra en el navegador sin recargar.
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { normalizarBusqueda } from '@/lib/formato';
import { NOMBRE_TIPO, nombreCategoria, principal, rutaCategoria, type ResumenNota } from '@/lib/novedades';
import type { Categoria, TipoArticulo } from '@/lib/tipos';
import { Buscar, Cerrar } from './Iconos';
import Nota from './Nota';

type Props = {
  notas: ResumenNota[];
  categorias: Categoria[];
  /** slug de la sección actual; null en la portada de Novedades */
  categoria: string | null;
};

const POR_PAGINA = 12;

function coincide(n: ResumenNota, q: string) {
  if (!q) return true;
  const texto = normalizarBusqueda(`${n.titulo} ${n.bajada} ${n.etiquetas.join(' ')} ${n.medio ?? ''} ${n.fuente ?? ''} ${n.texto}`);
  return q.split(' ').every((p) => texto.includes(p));
}

export default function Novedades({ notas, categorias, categoria }: Props) {
  const [consulta, setConsulta] = useState('');
  const [tipo, setTipo] = useState<'todo' | TipoArticulo>('todo');
  const [limite, setLimite] = useState(POR_PAGINA);

  // la búsqueda queda en la dirección (?q=) para poder compartirla
  useEffect(() => {
    if (!location.pathname.startsWith('/novedades-ia')) return;
    const p = new URLSearchParams(location.search);
    const q = p.get('q');
    const t = p.get('tipo') as TipoArticulo | null;
    if (q) setConsulta(q);
    if (t && t in NOMBRE_TIPO) setTipo(t);
  }, []);

  useEffect(() => {
    if (!location.pathname.startsWith('/novedades-ia')) return;
    const p = new URLSearchParams(location.search);
    if (consulta.trim()) p.set('q', consulta.trim());
    else p.delete('q');
    if (tipo !== 'todo') p.set('tipo', tipo);
    else p.delete('tipo');
    const nueva = `${location.pathname}${p.toString() ? `?${p}` : ''}`;
    if (nueva !== location.pathname + location.search) history.replaceState(history.state, '', nueva);
    setLimite(POR_PAGINA);
  }, [consulta, tipo]);

  const tiposPresentes = useMemo(() => Array.from(new Set(notas.map((n) => n.tipo))), [notas]);
  const q = normalizarBusqueda(consulta);
  const filtradas = useMemo(() => notas.filter((n) => (tipo === 'todo' || n.tipo === tipo) && coincide(n, q)), [notas, tipo, q]);
  const buscando = q.length > 0 || tipo !== 'todo';

  const lider = !buscando ? principal(filtradas) : null;
  const resto = lider ? filtradas.filter((n) => n.slug !== lider.slug) : filtradas;
  const columna = lider ? resto.slice(0, 3) : [];
  const rio = lider ? resto.slice(3) : resto;
  const visibles = rio.slice(0, limite);
  const cat = (slug: string) => nombreCategoria(slug, categorias);

  return (
    <>
      <div className="filtros">
        <div className="contenedor">
          <div className="filtros__fila">
            <nav className="secciones" aria-label="Secciones de Novedades IA">
              <Link href="/novedades-ia" aria-current={categoria === null ? 'page' : undefined}>
                Todas
              </Link>
              {categorias.map((c) => (
                <Link key={c.slug} href={rutaCategoria(c.slug)} aria-current={categoria === c.slug ? 'page' : undefined}>
                  {c.nombre}
                </Link>
              ))}
            </nav>
            <form className="buscador" role="search" onSubmit={(e) => e.preventDefault()}>
              <Buscar />
              <label htmlFor="buscar-notas" className="solo-lectores">
                Buscar en Novedades IA
              </label>
              <input id="buscar-notas" type="search" placeholder="Buscar" value={consulta} onChange={(e) => setConsulta(e.target.value)} autoComplete="off" enterKeyHint="search" />
              {consulta ? (
                <button type="button" className="buscador__limpiar" onClick={() => setConsulta('')} aria-label="Limpiar la búsqueda">
                  <Cerrar />
                </button>
              ) : null}
            </form>
          </div>
        </div>
      </div>

      <div className="contenedor">
        {tiposPresentes.length > 1 || buscando ? (
          <div className="tipos" role="group" aria-label="Filtrar por tipo">
            <button type="button" aria-pressed={tipo === 'todo'} onClick={() => setTipo('todo')}>
              Todo
            </button>
            {(['noticia', 'analisis', 'opinion'] as const)
              .filter((t) => tiposPresentes.includes(t))
              .map((t) => (
                <button key={t} type="button" aria-pressed={tipo === t} onClick={() => setTipo(t)}>
                  {t === 'opinion' ? 'Opinión' : t === 'analisis' ? 'Análisis' : 'Noticias'}
                </button>
              ))}
            <span className="tipos__resultado" aria-live="polite">
              {buscando ? `${filtradas.length} ${filtradas.length === 1 ? 'resultado' : 'resultados'}` : ''}
            </span>
          </div>
        ) : null}

        {notas.length === 0 ? (
          <div className="vacio">
            <p className="titular">Todavía no hay notas en esta sección.</p>
            <p>
              <Link href="/novedades-ia" className="enlace">
                Ver todas las novedades
              </Link>
            </p>
          </div>
        ) : filtradas.length === 0 ? (
          <div className="vacio">
            <p className="titular">Sin resultados para «{consulta.trim() || NOMBRE_TIPO[tipo as TipoArticulo]}».</p>
            <p>Probá con otra palabra o quitá el filtro.</p>
            <p>
              <button
                type="button"
                className="boton boton--suave"
                onClick={() => {
                  setConsulta('');
                  setTipo('todo');
                }}
              >
                Ver todas
              </button>
            </p>
          </div>
        ) : (
          <>
            {lider ? (
              <section className="novedades__portada" aria-label="Lo principal">
                <Nota nota={lider} categoria={cat(lider.categoria)} variante="principal" prioridad nivel={2} />
                {columna.length ? (
                  <div className="novedades__columna">
                    {columna.map((n) => (
                      <Nota key={n.slug} nota={n} categoria={cat(n.categoria)} variante="secundaria" />
                    ))}
                  </div>
                ) : null}
              </section>
            ) : null}

            {visibles.length ? (
              <section className="rio" aria-label={buscando ? 'Resultados' : 'Últimas'}>
                {!buscando ? (
                  <header className="encabezado">
                    <h2 className="titulo-seccion">Últimas</h2>
                  </header>
                ) : null}
                <div className="rio__lista">
                  {visibles.map((n) => (
                    <Nota key={n.slug} nota={n} categoria={cat(n.categoria)} variante="lista" />
                  ))}
                </div>
                {rio.length > limite ? (
                  <div className="rio__mas">
                    <button type="button" className="boton" onClick={() => setLimite((l) => l + POR_PAGINA)}>
                      Ver más notas
                    </button>
                  </div>
                ) : null}
              </section>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
