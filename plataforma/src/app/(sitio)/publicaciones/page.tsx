import type { Metadata } from 'next';
import FiltroObras from '@/componentes/FiltroObras';
import { FlechaExterna, OtraPestania } from '@/componentes/Iconos';
import JsonLd from '@/componentes/JsonLd';
import { obrasDerecho, trabajosPropios } from '@/lib/contenido';
import { fechaLarga } from '@/lib/fechas';
import { datosPublicaciones } from '@/lib/seo';
import { IMAGEN_SITIO } from '../../layout';

const DESCRIPCION =
  'Doctrina, investigación y opinión de Ezequiel Brunner sobre derecho e inteligencia artificial, con citas y notas de prensa. Cada entrada enlaza a la fuente original.';

export const metadata: Metadata = {
  title: 'Derecho, IA y publicaciones',
  description: DESCRIPCION,
  alternates: { canonical: '/publicaciones' },
  openGraph: { title: 'Derecho, IA y publicaciones · Ezequiel Brunner', description: DESCRIPCION, url: '/publicaciones', images: [IMAGEN_SITIO] },
};

const cita = obrasDerecho.find((o) => o.tipo === 'cita');
const medios = new Set(trabajosPropios.map((o) => o.medio)).size;
const paises = new Set(trabajosPropios.map((o) => o.pais).filter((p) => p !== 'Internacional')).size;

export default function Publicaciones() {
  return (
    <>
      <JsonLd datos={datosPublicaciones(obrasDerecho)} />
      <section className="cabezal" aria-labelledby="titulo">
        <div className="contenedor">
          <p className="etiqueta">Derecho, IA y publicaciones</p>
          <h1 id="titulo" className="titular-serif titular-serif--xl">
            Derecho e inteligencia artificial.
          </h1>
          <p className="entrada">
            Doctrina, investigación y opinión publicadas en Argentina, Chile y España, junto con las citas y la prensa que
            las mencionan. Cada entrada lleva a la fuente original.
          </p>
          <dl className="cifras">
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
        </div>
      </section>

      {cita && (
        <section className="contenedor" aria-label="Cita destacada">
          <a className="destacado" href={cita.url} target="_blank" rel="noopener noreferrer">
            <span className="etiqueta">Cita · {fechaLarga(cita.fecha)}</span>
            <span className="destacado__titulo">Citado por la Biblioteca del Congreso de la&nbsp;Nación</span>
            <span className="destacado__texto">{cita.nota}</span>
            <span className="destacado__ir">
              {cita.titulo} <FlechaExterna />
            </span>
            <OtraPestania />
          </a>
        </section>
      )}

      <section className="seccion seccion--ajustada" aria-label="Listado">
        <div className="contenedor">
          <FiltroObras obras={obrasDerecho} />
          <p className="aviso">Los textos completos se publican en cada medio. Este sitio no los reproduce: solo enlaza a la fuente.</p>
        </div>
      </section>
    </>
  );
}
