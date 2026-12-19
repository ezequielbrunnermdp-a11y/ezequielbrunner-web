// Piezas de presentación que se arman en el servidor (sin JavaScript en el navegador).
import Link from 'next/link';
import { citaAPA } from '@/lib/citas';
import { claveFecha, fechaCorta, haceCuanto, NOMBRES_TIPO } from '@/lib/formato';
import { portadaSVG } from '@/lib/portadas';
import type { Articulo, Noticia, Publicacion } from '@/lib/tipos';
import { Copiar, Flecha } from './Iconos';
import { BotonCopiar, Filtrable } from './Interactivos';

// ---------------------------------------------------------------- La mirada de Ezequiel
/** Una pieza propia: artículo escrito en la plataforma u opinión publicada en un medio. */
export interface PiezaMirada {
  slug: string;
  titulo: string;
  fecha: string | null;
  medio: string;
  subtipo: string;
  tema: string;
  resumen: string;
  propio: boolean;
}

export function piezasMirada(articulos: Articulo[], opiniones: Publicacion[]): PiezaMirada[] {
  const propias: PiezaMirada[] = articulos.map((a) => ({
    slug: a.slug, titulo: a.titulo, fecha: a.publicadoEn, medio: 'ezequielbrunner.com', subtipo: a.categoria || 'Opinión',
    tema: a.categoria || 'Opinión', resumen: a.bajada, propio: true,
  }));
  const externas: PiezaMirada[] = opiniones.map((o) => ({
    slug: o.slug, titulo: o.titulo, fecha: o.fecha, medio: o.medio, subtipo: o.subtipo ?? 'Opinión',
    tema: o.etiquetas[0] ?? 'Opinión', resumen: `${o.subtipo ?? 'Opinión'} publicada en ${o.medio}.`, propio: false,
  }));
  return [...propias, ...externas].sort((a, b) => claveFecha(b.fecha).localeCompare(claveFecha(a.fecha)));
}

export function ListaMirada({ piezas }: { piezas: PiezaMirada[] }) {
  return (
    <ul className="mirada-lista">
      {piezas.map((o) => (
        <li key={o.slug}>
          <Link href={`/actualidad/${o.slug}`}>
            <span className="f">
              {o.fecha ? fechaCorta(o.fecha) : 'Sin fecha'} · {o.medio}
            </span>
            <span className="t">{o.titulo}</span>
            <svg className="flecha" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M2.5 8h11M9 3.5L13.5 8 9 12.5" />
            </svg>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------- tarjetas de Actualidad
export interface DatosTarjeta {
  slug: string;
  titulo: string;
  resumen: string;
  tema: string;
  propio: boolean;
  fuente: string;
  cuando: string;
  lectura: string;
}

export function tarjetaDePieza(p: PiezaMirada): DatosTarjeta {
  return {
    slug: p.slug, titulo: p.titulo, resumen: p.resumen, tema: p.tema, propio: true, fuente: 'Ezequiel Brunner',
    cuando: p.fecha ? fechaCorta(p.fecha) : 'Sin fecha', lectura: p.propio ? 'Artículo' : `En ${p.medio}`,
  };
}

export function tarjetaDeNoticia(n: Noticia, ahora = new Date()): DatosTarjeta {
  return {
    slug: n.slug, titulo: n.titulo, resumen: n.resumen, tema: n.categoria, propio: false, fuente: n.fuente,
    cuando: haceCuanto(n.publicadaEn, ahora), lectura: '1 min',
  };
}

function Etiqueta({ d }: { d: DatosTarjeta }) {
  return d.propio ? <span className="etiqueta">Opinión · Ezequiel Brunner</span> : <span className="etiqueta externa">{d.tema}</span>;
}

function Meta({ d }: { d: DatosTarjeta }) {
  return (
    <div className="meta">
      <span className={`fuente${d.propio ? ' opinion' : ''}`}>{d.fuente}</span>
      <span>{d.cuando}</span>
      <span>{d.lectura}</span>
    </div>
  );
}

export function TarjetaNota({ d, grande = false }: { d: DatosTarjeta; grande?: boolean }) {
  const portada = <div className="img" data-portada="" dangerouslySetInnerHTML={{ __html: portadaSVG(d.slug, d.propio ? 'Opinión' : d.tema) }} />;
  if (grande)
    return (
      <Link className="portada-nota" href={`/actualidad/${d.slug}`} data-flip={d.slug} data-cursor="Leer">
        {portada}
        <div>
          <Etiqueta d={d} />
          <h2>{d.titulo}</h2>
          {d.resumen ? <p>{d.resumen}</p> : null}
          <Meta d={d} />
        </div>
      </Link>
    );
  return (
    <Link className="nota-tarjeta" href={`/actualidad/${d.slug}`} data-flip={d.slug} data-tema={d.tema} data-texto={`${d.titulo} ${d.resumen}`} data-cursor="Leer">
      {portada}
      <Etiqueta d={d} />
      <h3>{d.titulo}</h3>
      {d.resumen ? <p>{d.resumen}</p> : null}
      <Meta d={d} />
    </Link>
  );
}

// ---------------------------------------------------------------- biblioteca de publicaciones
export function metaPublicacion(p: Publicacion) {
  return [p.medio, p.fecha ? fechaCorta(p.fecha) : (p.codigo ?? 'Sin fecha')].filter(Boolean).join(' · ');
}

const FILTROS_BIBLIOTECA = [
  { valor: 'todo', etiqueta: 'Todo' },
  { valor: 'doctrina', etiqueta: 'Doctrina' },
  { valor: 'investigacion', etiqueta: 'Investigación' },
  { valor: 'ponencia', etiqueta: 'Ponencias' },
  { valor: 'opinion', etiqueta: 'Opinión' },
];

export function Biblioteca({ publicaciones }: { publicaciones: Publicacion[] }) {
  return (
    <>
      <Filtrable objetivo="estante" item=".ficha-pub" chips={FILTROS_BIBLIOTECA} etiqueta="Tipo" clase="biblioteca-herr" buscador={{ placeholder: 'Buscar por título, medio o tema' }} />
      <div className="estante" id="estante">
        {publicaciones.map((p) => (
          <article className="ficha-pub" key={p.slug} data-tema={p.tipo} data-texto={`${p.titulo} ${p.medio} ${p.etiquetas.join(' ')}`}>
            <p className="tipo">
              {NOMBRES_TIPO[p.tipo]}
              <span>{p.subtipo ?? p.etiquetas[0] ?? ''}</span>
            </p>
            <div>
              <h3>
                <Link href={`/publicaciones/${p.slug}`}>{p.titulo}</Link>
              </h3>
              <p className="det">
                {metaPublicacion(p)}
                {p.codigo ? ` · ${p.codigo}` : ''}
                {p.distincion ? ` · ${p.distincion}` : ''}
              </p>
            </div>
            <div className="acciones">
              <Link className="mini" href={`/publicaciones/${p.slug}`}>
                Ficha
              </Link>
              <a className="mini" href={p.url} target="_blank" rel="noopener noreferrer">
                {p.enlace ? 'Reseña' : 'Original'} <Flecha />
              </a>
              <BotonCopiar texto={citaAPA(p)} mensaje="Cita copiada">
                <Copiar /> Cita
              </BotonCopiar>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
