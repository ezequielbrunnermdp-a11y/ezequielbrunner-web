import type { Metadata } from 'next';
import Foto from '@/componentes/Foto';
import Obra from '@/componentes/Obra';
import { formacion, prensaGastronomia, proyectos, trayectoria } from '@/lib/contenido';
import { IMAGEN_SITIO } from '../../layout';

const DESCRIPCION =
  'Más de quince años en gastronomía: operaciones, equipos de hasta 135 personas, sucursales, producción y tecnología aplicada a la gestión.';

export const metadata: Metadata = {
  title: 'Experiencia',
  description: DESCRIPCION,
  alternates: { canonical: '/experiencia' },
  openGraph: { title: 'Experiencia · Ezequiel Brunner', description: DESCRIPCION, url: '/experiencia', images: [IMAGEN_SITIO] },
};

export default function Experiencia() {
  return (
    <>
      <section className="cabezal oscuro" aria-labelledby="titulo">
        <div className="contenedor">
          <p className="etiqueta">Experiencia</p>
          <h1 id="titulo" className="titular-l">
            Gastronomía, equipos y&nbsp;tecnología.
          </h1>
          <p className="entrada">
            Más de quince años en operaciones gastronómicas: de la barra de un show a la gerencia, con equipos de hasta 135
            personas en eventos de gran escala.
          </p>
        </div>
      </section>

      <figure className="foto-ancha foto-ancha--con-pie oscuro">
        <Foto nombre="equipo" alt="Equipo de barras de Puerto de Palos frente al escenario de Bendu Arena, en Mar del Plata." sizes="100vw" prioridad />
        <figcaption className="contenedor">Equipo de barras de Puerto de Palos en Bendu Arena, Mar del Plata.</figcaption>
      </figure>

      <section className="cronologia oscuro" aria-label="Trayectoria">
        <ol className="contenedor">
          {trayectoria.map((h) => (
            <li key={h.id} className={`hito${h.foto ? ' hito--foto' : ''}`} data-revelar>
              <p className={`hito__cuando${/^\d{4}$/.test(h.cuando) ? '' : ' hito__cuando--texto'}`}>{h.cuando}</p>
              <div className="hito__cuerpo">
                <h2 className="hito__titulo">{h.titulo}</h2>
                <p className="hito__texto">{h.texto}</p>
              </div>
              {h.foto && (
                <figure className="hito__foto">
                  <Foto nombre={h.foto.nombre} alt={h.foto.alt} sizes="(max-width: 760px) 100vw, 40vw" />
                </figure>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section id="tecnologia" className="seccion" aria-labelledby="tecnologia-titulo">
        <div className="contenedor">
          <div className="encabezado-fila" data-revelar>
            <div>
              <p className="etiqueta">Tecnología aplicada</p>
              <h2 id="tecnologia-titulo" className="titular-m">
                Herramientas para la operación diaria.
              </h2>
            </div>
            <p className="entrada entrada--chica">
              Automatizaciones, tableros y aplicaciones que ordenan la información para que los equipos decidan mejor.
            </p>
          </div>
          <ul className="proyectos" data-revelar>
            {proyectos.map((p) => (
              <li key={p.id} className="proyecto">
                <h3 className="proyecto__nombre">{p.nombre}</h3>
                <p className="proyecto__resumen">{p.resumen}</p>
                <p className="proyecto__meta">
                  <span>{p.ambito}</span>
                  <span>{p.estado}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="seccion gris" aria-labelledby="formacion-titulo">
        <div className="contenedor dos-columnas">
          <div data-revelar>
            <h2 id="formacion-titulo" className="etiqueta">
              Formación
            </h2>
            <ul className="lista-simple">
              {formacion.map((f) => (
                <li key={f.titulo}>
                  <span className="lista-simple__titulo">{f.titulo}</span>
                  <span className="lista-simple__meta">
                    {f.detalle}
                    {f.cuando ? ` · ${f.cuando}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {prensaGastronomia.length > 0 && (
            <div data-revelar>
              <h2 className="etiqueta">En la prensa</h2>
              <ol className="obras obras--compactas">
                {prensaGastronomia.map((o) => (
                  <Obra key={o.id} obra={o} conTipo={false} />
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
