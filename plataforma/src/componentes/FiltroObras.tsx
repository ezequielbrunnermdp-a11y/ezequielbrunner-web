'use client';
// Listado completo de publicaciones con filtro por tipo, agrupado por año.
import { useEffect, useMemo, useState } from 'react';
import { NOMBRE_FILTRO, TIPOS, type Publicacion, type TipoPublicacion } from '@/lib/tipos';
import Obra from './Obra';

type Filtro = 'todas' | TipoPublicacion;
const ANCLAS: Record<string, TipoPublicacion> = { prensa: 'prensa', citas: 'cita', doctrina: 'doctrina', opinion: 'opinion' };

export default function FiltroObras({ obras }: { obras: Publicacion[] }) {
  const [filtro, setFiltro] = useState<Filtro>('todas');

  useEffect(() => {
    const desdeAncla = ANCLAS[window.location.hash.slice(1)];
    if (desdeAncla) setFiltro(desdeAncla);
  }, []);

  const cuentas = useMemo(() => {
    const c = new Map<TipoPublicacion, number>();
    for (const o of obras) c.set(o.tipo, (c.get(o.tipo) ?? 0) + 1);
    return c;
  }, [obras]);

  const grupos = useMemo(() => {
    const visibles = filtro === 'todas' ? obras : obras.filter((o) => o.tipo === filtro);
    const porAnio = new Map<string, Publicacion[]>();
    for (const o of visibles) {
      const anio = o.fecha?.slice(0, 4) ?? 'Sin fecha';
      porAnio.set(anio, [...(porAnio.get(anio) ?? []), o]);
    }
    return [...porAnio.entries()].sort(([a], [b]) => (a === 'Sin fecha' ? 1 : b === 'Sin fecha' ? -1 : b.localeCompare(a)));
  }, [obras, filtro]);

  const total = grupos.reduce((n, [, l]) => n + l.length, 0);
  const opciones: Filtro[] = ['todas', ...TIPOS.filter((t) => cuentas.has(t))];

  return (
    <div className="listado">
      <div className="filtro" role="group" aria-label="Filtrar por tipo">
        {opciones.map((o) => (
          <button key={o} type="button" className="filtro__opcion" aria-pressed={filtro === o} onClick={() => setFiltro(o)}>
            {o === 'todas' ? 'Todas' : NOMBRE_FILTRO[o]}
            <span className="filtro__cuenta">{o === 'todas' ? obras.length : cuentas.get(o)}</span>
          </button>
        ))}
      </div>
      <p className="sr" aria-live="polite">
        {total} {total === 1 ? 'resultado' : 'resultados'}
      </p>
      {grupos.map(([anio, lista]) => (
        <section key={anio} className="anio" aria-labelledby={`anio-${anio}`}>
          <h2 className="anio__numero" id={`anio-${anio}`}>
            {anio}
          </h2>
          <ol className="obras">
            {lista.map((o) => (
              <Obra key={o.id} obra={o} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
