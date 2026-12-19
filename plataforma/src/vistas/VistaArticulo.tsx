// Página de cada nota: lectura cómoda, fuente visible, transparencia sobre el uso de IA.
import Link from 'next/link';
import Compartir from '@/componentes/Compartir';
import { FlechaAfuera, FlechaDerecha } from '@/componentes/Iconos';
import Nota from '@/componentes/Nota';
import Progreso from '@/componentes/Progreso';
import Video from '@/componentes/Video';
import { fechaHoraArgentina, fechaLarga } from '@/lib/formato';
import { etiquetaTipo, minutos, nombreCategoria, portadaDe, rutaCategoria, type ResumenNota } from '@/lib/novedades';
import type { Articulo, Categoria, Perfil } from '@/lib/tipos';

type Props = {
  articulo: Articulo;
  html: string;
  categorias: Categoria[];
  relacionadas: ResumenNota[];
  url: string;
  perfil: Perfil;
  vistaPrevia?: boolean;
};

const PAISES: Record<string, string> = { 'Diario Constitucional': 'Chile', 'El Periódico': 'España' };

export default function VistaArticulo({ articulo: a, html, categorias, relacionadas, url, perfil, vistaPrevia = false }: Props) {
  const categoria = nombreCategoria(a.categoria, categorias);
  const portada = portadaDe(a);
  const lectura = minutos(a);
  const tieneCuerpo = html.trim().length > 0;
  const fecha = a.publicadoEn ? fechaLarga(a.publicadoEn.slice(0, 10)) : null;
  const actualizada = a.actualizadoEn && a.publicadoEn && new Date(a.actualizadoEn).getTime() - new Date(a.publicadoEn).getTime() > 6 * 3600 * 1000;

  return (
    <article className="pagina articulo" data-tema="papel">
      {vistaPrevia ? (
        <div className="aviso-previa">
          <div className="contenedor">Vista previa · esta nota no está publicada ({a.estado}).</div>
        </div>
      ) : null}
      {tieneCuerpo ? <Progreso objetivo="texto-nota" /> : null}

      <header className="contenedor articulo__cabeza">
        <nav className="migas rotulo" aria-label="Ruta">
          <Link href="/novedades-ia">Novedades IA</Link>
          <FlechaDerecha />
          <Link href={rutaCategoria(a.categoria)}>{categoria}</Link>
          <FlechaDerecha />
          <span>{etiquetaTipo(a)}</span>
        </nav>
        <h1 className="titular articulo__titulo">{a.titulo}</h1>
        {a.bajada ? <p className="bajada articulo__bajada">{a.bajada}</p> : null}
        <div className="firma">
          <span className="firma__autor">
            <img src={perfil.fotos.retratoChico} alt="" width={36} height={36} loading="lazy" />
            Por {perfil.nombre}
          </span>
          <p className="meta">
            {fecha ? <time dateTime={a.publicadoEn!}>{fecha}</time> : <span>Fecha original no registrada</span>}
            {a.medio ? <span>Publicada en {a.medio}</span> : null}
            {lectura ? <span>{lectura} min de lectura</span> : null}
          </p>
        </div>
      </header>

      <div className="contenedor">
        <figure className="articulo__portada">
          <img src={portada.src} srcSet={portada.srcSet} sizes="(max-width: 1360px) 100vw, 1360px" alt={portada.alt} width={1600} height={900} fetchPriority="high" decoding="async" />
          {portada.credito ? <figcaption>{portada.estudio ? `Imagen: ${portada.credito}, de la serie de la portada del sitio.` : portada.credito}</figcaption> : null}
        </figure>

        <div className="articulo__cuerpo">
          {tieneCuerpo ? (
            <aside className="articulo__lateral" aria-label="Compartir">
              <Compartir url={url} titulo={a.titulo} vertical />
            </aside>
          ) : null}

          {a.video ? <Video url={a.video} titulo={a.titulo} /> : null}

          {tieneCuerpo ? <div id="texto-nota" className="prosa" dangerouslySetInnerHTML={{ __html: html }} /> : null}

          {a.urlExterna ? (
            <div className="afuera">
              <p className="rotulo">{tieneCuerpo ? 'Publicación original' : 'Texto completo'}</p>
              <p style={{ marginTop: 10 }}>
                {tieneCuerpo
                  ? `Una versión de este texto se publicó en ${a.medio ?? 'otro medio'}.`
                  : `${a.formato ?? 'Esta pieza'} se publicó ${a.medio ? `en ${a.medio}${PAISES[a.medio] ? ` (${PAISES[a.medio]})` : ''}` : 'en otro medio'}${fecha ? ` el ${fecha}` : ''}. El texto completo está en el sitio del medio.`}
              </p>
              <a className="boton boton--lleno" href={a.urlExterna} target="_blank" rel="noopener noreferrer">
                Leer en {a.medio ?? 'el medio'} <FlechaAfuera />
              </a>
            </div>
          ) : null}

          {a.fuente || a.asistidaIA || actualizada ? (
            <div className="fuente">
              {a.fuente ? (
                <p>
                  <strong>Fuente original.</strong>{' '}
                  {a.fuenteUrl ? (
                    <a href={a.fuenteUrl} target="_blank" rel="noopener noreferrer" className="enlace" style={{ fontWeight: 400, display: 'inline-flex' }}>
                      {a.fuente} <FlechaAfuera />
                    </a>
                  ) : (
                    a.fuente
                  )}
                  . Esta nota resume y comenta esa información; los datos completos están en la fuente.
                </p>
              ) : null}
              {a.asistidaIA ? (
                <p>
                  <strong>Uso de inteligencia artificial.</strong> El borrador de este texto se preparó con asistencia de IA; {perfil.nombre} lo revisó y editó antes de publicarlo.
                </p>
              ) : null}
              {actualizada ? <p>Actualizada el {fechaHoraArgentina(a.actualizadoEn!)}.</p> : null}
            </div>
          ) : null}

          <div className="compartir__fila">
            <span className="rotulo">Compartir esta nota</span>
            <Compartir url={url} titulo={a.titulo} />
          </div>
        </div>
      </div>

      {relacionadas.length ? (
        <section className="contenedor relacionadas" aria-labelledby="t-relacionadas">
          <header className="encabezado">
            <p className="rotulo">Seguir leyendo</p>
            <h2 className="titulo-seccion" id="t-relacionadas">
              Relacionadas
            </h2>
            <Link href="/novedades-ia" className="enlace">
              Novedades IA <FlechaDerecha />
            </Link>
          </header>
          <div className="relacionadas__grilla">
            {relacionadas.map((n, i) => (
              <Nota key={n.slug} nota={n} categoria={nombreCategoria(n.categoria, categorias)} variante="secundaria" revelar={i} sizes="(max-width: 860px) 96px, 33vw" />
            ))}
          </div>
        </section>
      ) : (
        <div style={{ height: 'clamp(72px, 9vw, 128px)' }} />
      )}
    </article>
  );
}
