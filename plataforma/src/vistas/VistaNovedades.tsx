// Novedades IA: cabecera de diario, secciones, búsqueda, nota principal y últimas.
import Link from 'next/link';
import { FlechaDerecha } from '@/componentes/Iconos';
import Novedades from '@/componentes/Novedades';
import { NOMBRES_TIPO } from '@/lib/formato';
import type { ResumenNota } from '@/lib/novedades';
import type { Categoria, Publicacion } from '@/lib/tipos';

type Props = {
  notas: ResumenNota[];
  categorias: Categoria[];
  categoria: Categoria | null;
  /** doctrina propia sobre IA (solo en la portada de Novedades) */
  doctrina: Publicacion[];
  hoy: string;
};

export default function VistaNovedades({ notas, categorias, categoria, doctrina, hoy }: Props) {
  return (
    <div className="pagina novedades" data-tema="papel">
      <header className="contenedor novedades__cabezal">
        <div className="novedades__fecha">
          <span className="rotulo">{hoy}</span>
          <span className="rotulo">Mar del Plata · Argentina</span>
        </div>
        {categoria ? (
          <>
            <p className="rotulo" style={{ marginTop: 'clamp(22px, 3.4vw, 48px)' }}>
              <Link href="/novedades-ia">Novedades IA</Link>
            </p>
            <h1 className="novedades__titulo" style={{ marginTop: 12, fontSize: 'clamp(2.6rem, 7vw, 6.4rem)' }}>
              {categoria.nombre}
            </h1>
            {categoria.descripcion ? <p className="bajada novedades__categoria-descripcion">{categoria.descripcion}</p> : null}
          </>
        ) : (
          <>
            <h1 className="novedades__titulo">Novedades IA</h1>
            <p className="bajada novedades__descripcion">Inteligencia artificial: noticias comentadas, análisis y opinión sobre tecnología, derecho y gestión.</p>
          </>
        )}
      </header>

      <Novedades notas={notas} categorias={categorias} categoria={categoria?.slug ?? null} />

      {doctrina.length ? (
        <section className="contenedor doctrina-ia" aria-labelledby="t-doctrina">
          <header className="encabezado" data-revelar>
            <p className="rotulo">Del autor</p>
            <h2 className="titulo-seccion" id="t-doctrina">
              Doctrina e investigación sobre IA
            </h2>
            <Link href="/sobre-mi#publicaciones" className="enlace">
              Publicaciones <FlechaDerecha />
            </Link>
          </header>
          <ol className="catalogo" role="list">
            {doctrina.map((p, i) => (
              <li key={p.slug} data-revelar style={{ ['--i' as string]: i }}>
                <Link href={`/publicaciones/${p.slug}`}>
                  <span className="catalogo__anio">{p.fecha ? p.fecha.slice(0, 4) : 's. f.'}</span>
                  <span className="catalogo__titulo">
                    <span className="subrayar">{p.titulo}</span>
                  </span>
                  <span className="catalogo__medio">
                    {NOMBRES_TIPO[p.tipo]} · {p.medio}
                  </span>
                  <FlechaDerecha />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <div style={{ height: 'clamp(72px, 9vw, 136px)' }} />
      )}
    </div>
  );
}
