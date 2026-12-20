import Link from 'next/link';
import type { CSSProperties } from 'react';
import Declaracion from '@/componentes/Declaracion';
import Foto from '@/componentes/Foto';
import { FlechaDerecha, FlechaExterna, OtraPestania } from '@/componentes/Iconos';
import JsonLd from '@/componentes/JsonLd';
import Miniatura from '@/componentes/Miniatura';
import Obra from '@/componentes/Obra';
import { establecimientos, obrasDerecho, perfil, trabajosPropios, trayectoria } from '@/lib/contenido';
import { fechaCorta, fechaLarga } from '@/lib/fechas';
import { completarImagenes } from '@/lib/imagen-noticia';
import { obtenerActualidad, obtenerVacantes } from '@/lib/planilla';
import { datosPersona, datosSitio } from '@/lib/seo';

export const revalidate = 300;

const cita = obrasDerecho.find((o) => o.tipo === 'cita');
const medios = new Set(trabajosPropios.map((o) => o.medio)).size;
const paises = new Set(trabajosPropios.map((o) => o.pais).filter((p) => p !== 'Internacional')).size;
const HITOS = ['inicios', 'cerveceria', 'puerto-de-palos', 'condor'];

export default async function Inicio() {
  const [noticias, vacantes] = await Promise.all([obtenerActualidad(), obtenerVacantes()]);
  const recientes = await completarImagenes(noticias.slice(0, 3), 3);
  const hitos = trayectoria.filter((h) => HITOS.includes(h.id));

  return (
    <>
      <JsonLd datos={datosPersona()} />
      <JsonLd datos={datosSitio()} />

      {/* Inicio */}
      <section className="portada oscuro" aria-labelledby="nombre">
        <div className="portada__foto">
          <Foto nombre="retrato" alt="Retrato de Ezequiel Brunner" sizes="(max-width: 760px) 100vw, (max-width: 1400px) 46vw, 640px" prioridad />
        </div>
        <div className="contenedor portada__contenido">
          <p className="etiqueta portada__lugar">{perfil.ubicacion}</p>
          <h1 id="nombre" className="portada__nombre">
            <span>Ezequiel</span> <span>Brunner</span>
          </h1>
          <p className="portada__bajada">{perfil.bajada}</p>
        </div>
      </section>

      {/* Sobre mí */}
      <section id="sobre-mi" className="seccion sobre-mi" aria-labelledby="sobre-mi-titulo">
        <div className="contenedor">
          <h2 id="sobre-mi-titulo" className="etiqueta">
            Sobre mí
          </h2>
          <Declaracion texto={perfil.declaracion} />
          <ol className="facetas">
            {perfil.facetas.map((f, i) => (
              <li key={f.titulo} className="faceta" data-revelar style={{ '--d': i } as CSSProperties}>
                <span className="faceta__n">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="faceta__titulo">{f.titulo}</h3>
                <p className="faceta__texto">{f.texto}</p>
                {f.enlace && (
                  <Link className="enlace-flecha" href={f.enlace.href}>
                    {f.enlace.texto}
                    <FlechaDerecha />
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Derecho, IA y publicaciones */}
      <section id="publicaciones" className="seccion obras-inicio" aria-labelledby="obras-titulo">
        <div className="contenedor">
          <div className="obras-inicio__cabeza" data-revelar>
            <p className="etiqueta">Derecho, IA y publicaciones</p>
            <h2 id="obras-titulo" className="titular-serif">
              Derecho e inteligencia&nbsp;artificial.
            </h2>
            <p className="entrada">
              Doctrina, investigación y opinión sobre transparencia algorítmica, justicia y derecho del trabajo.
            </p>
          </div>
          <dl className="cifras" data-revelar>
            <div>
              <dt>Publicaciones propias</dt>
              <dd>{trabajosPropios.length}</dd>
            </div>
            <div>
              <dt>Medios</dt>
              <dd>{medios}</dd>
            </div>
            <div>
              <dt>Países</dt>
              <dd>{paises}</dd>
            </div>
          </dl>
          {cita && (
            <a className="destacado" href={cita.url} target="_blank" rel="noopener noreferrer" data-revelar>
              <span className="etiqueta">Cita · {fechaLarga(cita.fecha)}</span>
              <span className="destacado__titulo">Citado por la Biblioteca del Congreso de la&nbsp;Nación</span>
              <span className="destacado__texto">El Dossier Legislativo n.º 335 incluye su artículo de SAIJ en la sección de doctrina.</span>
              <span className="destacado__ir">
                Ver el dossier <FlechaExterna />
              </span>
              <OtraPestania />
            </a>
          )}
          <ol className="obras obras--inicio" data-revelar>
            {trabajosPropios.slice(0, 5).map((o) => (
              <Obra key={o.id} obra={o} />
            ))}
          </ol>
          <Link className="enlace-flecha enlace-flecha--grande" href="/publicaciones">
            Todas las publicaciones, citas y prensa
            <FlechaDerecha />
          </Link>
        </div>
      </section>

      {/* Experiencia */}
      <section id="experiencia" className="experiencia-inicio oscuro" aria-labelledby="experiencia-titulo">
        <figure className="foto-ancha">
          <Foto nombre="equipo" alt="Equipo de barras de Puerto de Palos frente al escenario de Bendu Arena, en Mar del Plata." sizes="100vw" />
        </figure>
        <div className="contenedor experiencia-inicio__cuerpo">
          <div className="experiencia-inicio__cabeza" data-revelar>
            <p className="etiqueta">Experiencia</p>
            <h2 id="experiencia-titulo" className="titular-l">
              Más de quince años en gastronomía.
            </h2>
            <p className="entrada">De la barra de un show a la gerencia de operaciones: equipos, sucursales, producción y tecnología aplicada.</p>
          </div>
          <ol className="hitos-inicio" data-revelar>
            {hitos.map((h) => (
              <li key={h.id}>
                <span className="hitos-inicio__cuando">{h.cuando}</span>
                <span className="hitos-inicio__titulo">{h.titulo}</span>
              </li>
            ))}
          </ol>
          <Link className="enlace-flecha enlace-flecha--grande" href="/experiencia">
            La experiencia completa
            <FlechaDerecha />
          </Link>
        </div>
      </section>

      {/* Actualidad IA */}
      <section id="actualidad" className="seccion actualidad-inicio gris" aria-labelledby="actualidad-titulo">
        <div className="contenedor">
          <div className="encabezado-fila" data-revelar>
            <div>
              <p className="etiqueta">Actualidad IA</p>
              <h2 id="actualidad-titulo" className="titular-m">
                Inteligencia artificial, tecnología y&nbsp;derecho.
              </h2>
            </div>
            <Link className="enlace-flecha" href="/actualidad">
              Todas las noticias
              <FlechaDerecha />
            </Link>
          </div>
          {recientes.length > 0 ? (
            <ul className="noticias-grilla" data-revelar>
              {recientes.map((n) => (
                <li key={n.id}>
                  <a className="noticia" href={n.url} target="_blank" rel="noopener noreferrer">
                    <Miniatura src={n.imagen} medio={n.medio} />
                    <span className="noticia__meta">
                      <span>{n.medio}</span>
                      <time dateTime={n.fecha}>{fechaCorta(n.fecha)}</time>
                    </span>
                    <span className="noticia__titulo">{n.titulo}</span>
                    <OtraPestania />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="vacio">Pronto vas a encontrar acá las noticias más relevantes.</p>
          )}
        </div>
      </section>

      {/* Trabajá con nosotros */}
      <section id="trabaja" className="seccion trabaja-inicio" aria-labelledby="trabaja-titulo">
        <div className="contenedor">
          <div className="encabezado-fila" data-revelar>
            <div>
              <p className="etiqueta">Trabajá con nosotros</p>
              <h2 id="trabaja-titulo" className="titular-m">
                Búsquedas laborales en gastronomía.
              </h2>
            </div>
            <Link className="enlace-flecha" href="/trabaja-con-nosotros">
              Ver búsquedas y postularte
              <FlechaDerecha />
            </Link>
          </div>
          <ul className="locales" data-revelar>
            {establecimientos.map((e) => {
              const n = vacantes.filter((v) => v.establecimiento === e.id).length;
              return (
                <li key={e.id}>
                  <Link className="local-fila" href={`/trabaja-con-nosotros#${e.id}`}>
                    <span className="local-fila__nombre">{e.nombre}</span>
                    <span className="local-fila__sede">{e.sede}</span>
                    <span className={`estado${n ? ' estado--activo' : ''}`}>
                      {n ? `${n} ${n === 1 ? 'búsqueda activa' : 'búsquedas activas'}` : 'Recibe CV'}
                    </span>
                    <FlechaDerecha className="icono local-fila__flecha" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Contacto */}
      <section id="contacto" className="seccion contacto oscuro" aria-labelledby="contacto-titulo">
        <div className="contenedor contacto__grilla">
          <div data-revelar>
            <h2 id="contacto-titulo" className="etiqueta">
              Contacto
            </h2>
            <p className="contacto__frase">Para prensa, ámbitos académicos e intercambio profesional.</p>
          </div>
          <ul className="contacto__lista" data-revelar>
            <li>
              <a href={`mailto:${perfil.enlaces.email}`}>
                <span className="contacto__red">Correo</span>
                <span className="contacto__valor">{perfil.enlaces.email}</span>
                <FlechaDerecha />
              </a>
            </li>
            <li>
              <a href={perfil.enlaces.linkedin} target="_blank" rel="noopener noreferrer me">
                <span className="contacto__red">LinkedIn</span>
                <span className="contacto__valor">in/ezequielbrunner</span>
                <FlechaExterna />
                <OtraPestania />
              </a>
            </li>
            <li>
              <a href={perfil.enlaces.aboutme} target="_blank" rel="noopener noreferrer me">
                <span className="contacto__red">About.me</span>
                <span className="contacto__valor">about.me/ezequielbrunner</span>
                <FlechaExterna />
                <OtraPestania />
              </a>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
