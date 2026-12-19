import type { Metadata } from 'next';
import { Flecha } from '@/componentes/Iconos';
import { ControlesTira, ProfundidadTrayectoria, Subnav } from '@/componentes/Interactivos';
import JsonLd from '@/componentes/JsonLd';
import { Biblioteca } from '@/componentes/Piezas';
import { obtenerMenciones, obtenerPerfil, obtenerPrensa, obtenerPublicaciones, obtenerTrayectoria } from '@/lib/contenido';
import { fechaLarga } from '@/lib/formato';
import { grafo, migas, paginaPerfil, persona } from '@/lib/seo';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Ezequiel Brunner · Trayectoria, doctrina y publicaciones',
  description:
    'Germán Ezequiel Brunner, de Mar del Plata: gerente de operaciones gastronómicas y estudiante de Abogacía en la Universidad Kennedy. Trayectoria, doctrina y publicaciones, menciones académicas y prensa.',
  alternates: { canonical: '/ezequiel-brunner' },
  openGraph: { type: 'profile', title: 'Ezequiel Brunner', url: '/ezequiel-brunner', firstName: 'Ezequiel', lastName: 'Brunner' },
};

const SECCIONES: [string, string][] = [
  ['sobre-mi', 'Sobre mí'],
  ['trayectoria', 'Trayectoria'],
  ['biblioteca', 'Doctrina y publicaciones'],
  ['menciones', 'Menciones académicas'],
  ['prensa', 'Prensa y medios'],
];

const FOTOS: Record<string, string> = {
  equipo: 'Equipo de Puerto de Palos en Bendu Arena.',
  operacion: 'Coordinación del equipo durante un evento.',
};

export default async function EzequielBrunner() {
  const [perfil, trayectoria, publicaciones, menciones, prensa] = await Promise.all([obtenerPerfil(), obtenerTrayectoria(), obtenerPublicaciones(), obtenerMenciones(), obtenerPrensa()]);
  const academicas = publicaciones.filter((p) => p.tipo !== 'opinion');
  const opiniones = publicaciones.filter((p) => p.tipo === 'opinion');

  return (
    <>
      <section className="perfil-portada ancho" aria-labelledby="perfil-nombre">
        <div>
          <p className="rotulo">
            <span className="num">03</span>Sección
          </p>
          <h1 className="perfil-nombre" id="perfil-nombre" style={{ marginTop: 18 }}>
            Ezequiel
            <br />
            <em>Brunner</em>
          </h1>
          <div className="perfil-rol">
            <b>{perfil.rol}</b>
            <span>{perfil.estudios}</span>
            <span>{perfil.ubicacion}</span>
          </div>
          <p className="perfil-completo">Nombre completo: {perfil.nombreCompleto}</p>
        </div>
        <figure className="perfil-foto">
          <img src="/img/retrato-bn-697.webp" srcSet="/img/retrato-bn-480.webp 480w, /img/retrato-bn-697.webp 697w" sizes="(max-width: 760px) 100vw, 40vw" width={697} height={1046} alt="Retrato en blanco y negro de Ezequiel Brunner" />
        </figure>
      </section>
      <Subnav secciones={SECCIONES} />

      <section className="banda" id="sobre-mi" aria-labelledby="t-sobre">
        <div className="ancho bio">
          <div>
            <p className="rotulo">A</p>
            <h2 className="titulo-seccion" id="t-sobre" style={{ marginTop: 14 }}>
              Sobre mí
            </h2>
          </div>
          <div className="bio-texto">
            {perfil.bio.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
            <dl className="bio-datos">
              {perfil.datos.map((d) => (
                <div key={d.k}>
                  <dt>{d.k}</dt>
                  <dd>{d.v}</dd>
                </div>
              ))}
            </dl>
            <p className="aclaracion">{perfil.aclaracion}</p>
          </div>
        </div>
      </section>

      <section className="banda" id="trayectoria" aria-labelledby="t-tray" style={{ paddingTop: 0 }}>
        <div className="ancho">
          <p className="rotulo">B</p>
          <h2 className="titulo-seccion" id="t-tray" style={{ margin: '14px 0 40px' }}>
            Trayectoria
          </h2>
          <ol className="trayectoria">
            {trayectoria.map((h) => (
              <li className="hito" key={h.id}>
                <p className="cuando">{h.cuando}</p>
                <div className="cuerpo">
                  <p className="ambito">{h.ambito}</p>
                  <h3>{h.titulo}</h3>
                  <p>{h.texto}</p>
                  {h.foto ? (
                    <figure>
                      <img src={`/img/${h.foto}-bn-640.webp`} srcSet={`/img/${h.foto}-bn-640.webp 640w, /img/${h.foto}-bn-1080.webp 1080w`} sizes="(max-width: 760px) 90vw, 520px" alt={FOTOS[h.foto] ?? ''} loading="lazy" />
                    </figure>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
          <ProfundidadTrayectoria />
        </div>
      </section>

      <section className="banda" id="biblioteca" aria-labelledby="t-bib" style={{ paddingTop: 0 }}>
        <div className="ancho">
          <div className="cabecera-banda">
            <div>
              <p className="rotulo">C</p>
              <h2 className="titulo-seccion" id="t-bib" style={{ marginTop: 14 }}>
                Doctrina y<br />
                publicaciones
              </h2>
            </div>
            <p style={{ maxWidth: '28em', color: 'var(--plata)' }}>
              {academicas.length} trabajos académicos y {opiniones.length} textos de opinión, con su fuente original, ficha y cita para copiar.
            </p>
          </div>
          <Biblioteca publicaciones={publicaciones} />
        </div>
      </section>

      <section className="banda" id="menciones" aria-labelledby="t-men" style={{ paddingTop: 0 }}>
        <div className="ancho">
          <p className="rotulo">D</p>
          <h2 className="titulo-seccion" id="t-men" style={{ margin: '14px 0 36px' }}>
            Menciones
            <br />
            académicas
          </h2>
          <div className="menciones">
            {menciones.map((m) => (
              <article className="mencion" key={m.slug}>
                <p className="inst">
                  {m.institucion} · {fechaLarga(m.fecha)}
                </p>
                <h3>{m.titulo}</h3>
                <p>{m.descripcion}</p>
                <a className="boton" href={m.url} target="_blank" rel="noopener noreferrer">
                  Ver el documento{m.referencia ? ` · ${m.referencia}` : ''} <Flecha />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="banda" id="prensa" aria-labelledby="t-pre" style={{ paddingTop: 0 }}>
        <div className="ancho">
          <div className="cabecera-banda">
            <div>
              <p className="rotulo">E</p>
              <h2 className="titulo-seccion" id="t-pre" style={{ marginTop: 14 }}>
                Prensa
                <br />y medios
              </h2>
            </div>
            <ControlesTira objetivo="tira-prensa" />
          </div>
          <div className="prensa" id="tira-prensa" tabIndex={0} aria-label="Notas de prensa">
            {prensa.map((n) => (
              <a className="recorte" href={n.url} target="_blank" rel="noopener noreferrer" key={n.slug} data-cursor="Leer">
                <span className="cabecera">{n.medio}</span>
                <span className="fecha">
                  {n.fecha ? fechaLarga(n.fecha) : 'Sin fecha registrada'} · {n.tema}
                </span>
                <h3>{n.titulo}</h3>
                <span className="leer">Leer en {n.medio} ↗</span>
              </a>
            ))}
          </div>
          <div className="fotos">
            <figure>
              <img src="/img/equipo-bn-1080.webp" srcSet="/img/equipo-bn-640.webp 640w, /img/equipo-bn-1080.webp 1080w" sizes="(max-width: 760px) 90vw, 55vw" alt={FOTOS.equipo} loading="lazy" />
              <figcaption>{FOTOS.equipo}</figcaption>
            </figure>
            <figure>
              <img src="/img/operacion-bn-1080.webp" srcSet="/img/operacion-bn-640.webp 640w, /img/operacion-bn-1080.webp 1080w" sizes="(max-width: 760px) 90vw, 40vw" alt={FOTOS.operacion} loading="lazy" />
              <figcaption>{FOTOS.operacion}</figcaption>
            </figure>
          </div>
        </div>
      </section>
      <JsonLd datos={grafo(paginaPerfil(perfil), persona(perfil), migas([{ nombre: 'Inicio', ruta: '/' }, { nombre: 'Ezequiel Brunner', ruta: '/ezequiel-brunner' }]))} />
    </>
  );
}
