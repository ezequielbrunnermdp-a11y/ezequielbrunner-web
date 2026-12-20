'use client';
// Publicaciones con filtro por tipo y cita lista para copiar.
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { citaAPA } from '@/lib/citas';
import { fechaLarga, NOMBRES_TIPO } from '@/lib/formato';
import type { Publicacion, TipoPublicacion } from '@/lib/tipos';
import CopiarCita from './CopiarCita';
import { Documento, FlechaAfuera, FlechaDerecha } from './Iconos';

const ORDEN: TipoPublicacion[] = ['doctrina', 'investigacion', 'ponencia', 'opinion'];

export default function Obras({ publicaciones }: { publicaciones: Publicacion[] }) {
  const [tipo, setTipo] = useState<'todas' | TipoPublicacion>('todas');
  const cuenta = useMemo(() => {
    const c: Record<string, number> = {};
    publicaciones.forEach((p) => (c[p.tipo] = (c[p.tipo] ?? 0) + 1));
    return c;
  }, [publicaciones]);
  const lista = tipo === 'todas' ? publicaciones : publicaciones.filter((p) => p.tipo === tipo);

  return (
    <div>
      <div className="biblio__filtros" role="group" aria-label="Filtrar publicaciones">
        <button type="button" aria-pressed={tipo === 'todas'} onClick={() => setTipo('todas')}>
          Todas<sup>{publicaciones.length}</sup>
        </button>
        {ORDEN.filter((t) => cuenta[t]).map((t) => (
          <button key={t} type="button" aria-pressed={tipo === t} onClick={() => setTipo(t)}>
            {NOMBRES_TIPO[t]}
            <sup>{cuenta[t]}</sup>
          </button>
        ))}
      </div>
      <ol role="list" style={{ margin: 0, padding: 0 }}>
        {lista.map((p) => {
          const interna = p.tipo !== 'opinion';
          const medioLegible = p.medio === 'SAIJ' ? 'SAIJ' : p.medio;
          return (
            <li key={p.slug} className="obra">
              <p className="meta">
                <span>{p.subtipo || NOMBRES_TIPO[p.tipo]}</span>
                <span>{p.medio}</span>
                {p.fecha ? <span>{fechaLarga(p.fecha)}</span> : null}
                {p.codigo ? <span className="cifra">{p.codigo}</span> : null}
              </p>
              <h3 className="obra__titulo">
                {interna ? (
                  <Link href={`/publicaciones/${p.slug}`}>
                    <span className="subrayar">{p.titulo}</span>
                  </Link>
                ) : (
                  <a href={p.url} target="_blank" rel="noopener noreferrer">
                    <span className="subrayar">{p.titulo}</span>
                  </a>
                )}
              </h3>
              {p.resumen ? <p className="obra__resumen">{p.resumen}</p> : null}
              {p.distincion ? <p className="obra__resumen obra__distincion">{p.distincion}</p> : null}
              <div className="obra__acciones">
                {interna ? (
                  <Link href={`/publicaciones/${p.slug}`} className="enlace">
                    Ficha <FlechaDerecha />
                  </Link>
                ) : null}
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="enlace">
                    {p.tipo === 'opinion' ? `Leer en ${medioLegible}` : p.tipo === 'ponencia' ? 'Ver el anuario' : `Abrir en ${medioLegible}`} <FlechaAfuera />
                  </a>
                ) : null}
                {p.pdf ? (
                  <a href={p.pdf} target="_blank" rel="noopener noreferrer" className="enlace">
                    <Documento /> PDF
                  </a>
                ) : null}
                <CopiarCita texto={citaAPA(p)} etiqueta="Citar" />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
