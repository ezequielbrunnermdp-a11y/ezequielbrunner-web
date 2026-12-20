import type { Metadata } from 'next';
import { OtraPestania } from '@/componentes/Iconos';
import Miniatura from '@/componentes/Miniatura';
import { fechaCorta, mesAnio } from '@/lib/fechas';
import { completarImagenes } from '@/lib/imagen-noticia';
import { obtenerActualidad, type Noticia } from '@/lib/planilla';
import { IMAGEN_SITIO } from '../../layout';

export const revalidate = 300;

const DESCRIPCION = 'Noticias de inteligencia artificial, tecnología y derecho, seleccionadas por Ezequiel Brunner, con enlace a cada fuente original.';

export const metadata: Metadata = {
  title: 'Actualidad IA',
  description: DESCRIPCION,
  alternates: { canonical: '/actualidad' },
  openGraph: { title: 'Actualidad IA · Ezequiel Brunner', description: DESCRIPCION, url: '/actualidad', images: [IMAGEN_SITIO] },
};

function porMes(noticias: Noticia[]): [string, Noticia[]][] {
  const grupos = new Map<string, Noticia[]>();
  for (const n of noticias) {
    const mes = n.fecha.slice(0, 7);
    grupos.set(mes, [...(grupos.get(mes) ?? []), n]);
  }
  return [...grupos.entries()];
}

export default async function Actualidad() {
  const noticias = await completarImagenes(await obtenerActualidad());
  const [primera, ...resto] = noticias;

  return (
    <>
      <section className="cabezal gris" aria-labelledby="titulo">
        <div className="contenedor">
          <p className="etiqueta">Actualidad IA</p>
          <h1 id="titulo" className="titular-l">
            Inteligencia artificial, tecnología y&nbsp;derecho.
          </h1>
          <p className="entrada">Una selección de noticias, en orden cronológico, con enlace a cada fuente original.</p>
        </div>
      </section>

      <section className="seccion seccion--ajustada gris actualidad" aria-label="Noticias">
        <div className="contenedor">
          {!primera && <p className="vacio">Todavía no hay noticias cargadas.</p>}
          {primera && (
            <a className="noticia noticia--principal" href={primera.url} target="_blank" rel="noopener noreferrer">
              <Miniatura src={primera.imagen} medio={primera.medio} />
              <span className="noticia__texto">
                <span className="noticia__meta">
                  <span>{primera.medio}</span>
                  <time dateTime={primera.fecha}>{fechaCorta(primera.fecha)}</time>
                  {primera.tema && <span>{primera.tema}</span>}
                </span>
                <span className="noticia__titulo">{primera.titulo}</span>
                <span className="noticia__ir">Leer en {primera.medio}</span>
              </span>
              <OtraPestania />
            </a>
          )}
          {porMes(resto).map(([mes, lista]) => (
            <section key={mes} className="mes" aria-labelledby={`mes-${mes}`}>
              <h2 id={`mes-${mes}`} className="mes__titulo">
                {mesAnio(mes)}
              </h2>
              <ol className="noticias-lista">
                {lista.map((n) => (
                  <li key={n.id}>
                    <a className="noticia noticia--fila" href={n.url} target="_blank" rel="noopener noreferrer">
                      <Miniatura src={n.imagen} medio={n.medio} />
                      <span className="noticia__texto">
                        <span className="noticia__meta">
                          <span>{n.medio}</span>
                          <time dateTime={n.fecha}>{fechaCorta(n.fecha)}</time>
                          {n.tema && <span>{n.tema}</span>}
                        </span>
                        <span className="noticia__titulo">{n.titulo}</span>
                      </span>
                      <OtraPestania />
                    </a>
                  </li>
                ))}
              </ol>
            </section>
          ))}
          <p className="aviso">Selección editorial. Los contenidos y las imágenes pertenecen a cada medio.</p>
        </div>
      </section>
    </>
  );
}
