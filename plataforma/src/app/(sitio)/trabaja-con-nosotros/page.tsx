import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import CopiarCorreo from '@/componentes/CopiarCorreo';
import Foto from '@/componentes/Foto';
import { FlechaDerecha } from '@/componentes/Iconos';
import JsonLd from '@/componentes/JsonLd';
import { CORREO_RRHH } from '@/lib/config';
import { establecimientos } from '@/lib/contenido';
import { fechaLarga } from '@/lib/fechas';
import { obtenerVacantes } from '@/lib/planilla';
import { enlacePostulacion } from '@/lib/postulacion';
import { datosVacante } from '@/lib/seo';
import { IMAGEN_SITIO } from '../../layout';

export const revalidate = 300;

const DESCRIPCION =
  'Búsquedas laborales en Puerto de Palos (Casino Central y Puerto de Mar del Plata), El Cóndor Coffee Shop y las barras de Bendu Arena. Postulación por correo.';

export const metadata: Metadata = {
  title: 'Trabajá con nosotros',
  description: DESCRIPCION,
  alternates: { canonical: '/trabaja-con-nosotros' },
  openGraph: { title: 'Trabajá con nosotros', description: DESCRIPCION, url: '/trabaja-con-nosotros', images: [IMAGEN_SITIO] },
};

export default async function TrabajaConNosotros() {
  const vacantes = await obtenerVacantes();
  const total = vacantes.length;

  return (
    <>
      {vacantes.map((v) => {
        const e = establecimientos.find((x) => x.id === v.establecimiento);
        return e ? <JsonLd key={v.id} datos={datosVacante(v, e)} /> : null;
      })}

      <section className="cabezal" aria-labelledby="titulo">
        <div className="contenedor">
          <p className="etiqueta">Empleo en gastronomía · Mar del Plata</p>
          <h1 id="titulo" className="titular-l">
            Trabajá con nosotros.
          </h1>
          <p className="entrada">
            Elegí el establecimiento y el puesto, y enviá tu CV por correo. Si no hay búsquedas abiertas, podés dejarlo para
            las próximas.
          </p>
          <p className="resumen-vacantes">
            <span className={`estado${total ? ' estado--activo' : ''}`}>
              {total ? `${total} ${total === 1 ? 'búsqueda activa' : 'búsquedas activas'}` : 'Sin búsquedas activas por ahora'}
            </span>
          </p>
        </div>
      </section>

      <figure className="foto-ancha foto-ancha--con-pie">
        <Foto nombre="operacion" alt="Personal de Puerto de Palos coordinando el servicio durante un evento." sizes="100vw" prioridad />
        <figcaption className="contenedor">Equipo de Puerto de Palos durante un evento.</figcaption>
      </figure>

      <nav className="indice-locales contenedor" aria-label="Establecimientos">
        {establecimientos.map((e) => {
          const n = vacantes.filter((v) => v.establecimiento === e.id).length;
          return (
            <a key={e.id} href={`#${e.id}`}>
              <span>
                {e.nombre} <span className="indice-locales__sede">· {e.sede}</span>
              </span>
              <span className={`estado${n ? ' estado--activo' : ''}`}>
                {n ? `${n} ${n === 1 ? 'búsqueda activa' : 'búsquedas activas'}` : 'Recibe CV'}
              </span>
            </a>
          );
        })}
      </nav>

      <div className="locales-detalle">
        {establecimientos.map((e, i) => {
          const propias = vacantes.filter((v) => v.establecimiento === e.id);
          return (
            <section key={e.id} id={e.id} className="local" aria-labelledby={`${e.id}-titulo`} style={{ '--i': i } as CSSProperties}>
              <div className="contenedor local__grilla">
                <header className="local__cabeza" data-revelar>
                  <h2 id={`${e.id}-titulo`} className="local__nombre">
                    {e.nombre}
                    <span className="local__sede">{e.sede}</span>
                  </h2>
                  <p className="local__descripcion">{e.descripcion}</p>
                </header>
                <div className="local__vacantes" data-revelar>
                  {propias.length > 0 ? (
                    <ul className="vacantes">
                      {propias.map((v) => (
                        <li key={v.id} id={v.id} className="vacante">
                          <div className="vacante__texto">
                            <h3 className="vacante__puesto">{v.puesto}</h3>
                            <p className="vacante__meta">
                              {v.jornada && <span>{v.jornada}</span>}
                              {v.fecha && <span>Publicada el {fechaLarga(v.fecha)}</span>}
                            </p>
                            {v.descripcion && <p className="vacante__descripcion">{v.descripcion}</p>}
                          </div>
                          <a className="boton" href={enlacePostulacion(e.etiqueta, v.puesto)}>
                            Postularme
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="local__vacio">
                      <p>No hay búsquedas abiertas en este momento.</p>
                      <a className="enlace-flecha" href={enlacePostulacion(e.etiqueta)}>
                        Dejar mi CV para próximas búsquedas
                        <FlechaDerecha />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <section className="seccion gris como-postularse" aria-labelledby="como-titulo">
        <div className="contenedor dos-columnas">
          <div data-revelar>
            <p className="etiqueta">Postulación</p>
            <h2 id="como-titulo" className="titular-m">
              Cómo postularte.
            </h2>
          </div>
          <div data-revelar>
            <ol className="pasos">
              <li>Elegí el establecimiento y el puesto que te interesa.</li>
              <li>
                Tocá «Postularme»: se abre tu correo con el asunto armado. Adjuntá tu CV y completá tus datos.
              </li>
              <li>Si preferís escribir directamente, indicá en el asunto el establecimiento y el puesto.</li>
            </ol>
            <div className="correo-rrhh">
              <a href={`mailto:${CORREO_RRHH}`} className="correo-rrhh__direccion">
                {CORREO_RRHH}
              </a>
              <CopiarCorreo correo={CORREO_RRHH} />
            </div>
            <p className="aviso aviso--izq">
              Tu CV viaja desde tu propio correo a la casilla de selección: este sitio no recibe ni guarda datos personales.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
