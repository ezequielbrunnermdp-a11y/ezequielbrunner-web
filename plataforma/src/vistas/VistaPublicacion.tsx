// Ficha de cada trabajo de doctrina, investigación o ponencia, con su cita lista para copiar.
import Link from 'next/link';
import CopiarCita from '@/componentes/CopiarCita';
import { Documento, FlechaAfuera, FlechaIzquierda } from '@/componentes/Iconos';
import { citaAPA } from '@/lib/citas';
import { fechaLarga, NOMBRES_TIPO } from '@/lib/formato';
import type { Publicacion } from '@/lib/tipos';

export default function VistaPublicacion({ publicacion: p, autor }: { publicacion: Publicacion; autor: string }) {
  const filas = [
    { k: 'Tipo', v: p.subtipo || NOMBRES_TIPO[p.tipo] },
    { k: 'Autor', v: autor },
    { k: 'Publicado en', v: p.medio },
    { k: 'Fecha', v: p.fecha ? fechaLarga(p.fecha) : 'Sin fecha registrada' },
    ...(p.codigo ? [{ k: 'Identificador', v: p.codigo }] : []),
    ...(p.etiquetas.length ? [{ k: 'Temas', v: p.etiquetas.join(', ') }] : []),
    { k: 'Idioma', v: p.idioma === 'en' ? 'Inglés' : 'Castellano' },
    ...(p.distincion ? [{ k: 'Distinción', v: p.distincion }] : []),
  ];
  return (
    <article className="pagina" data-tema="papel">
      <div className="contenedor ficha">
        <p className="rotulo">
          <Link href="/sobre-mi#publicaciones" className="enlace" style={{ fontSize: 'inherit', fontWeight: 'inherit', color: 'inherit' }}>
            <FlechaIzquierda /> Publicaciones
          </Link>
        </p>
        <h1 className="titular ficha__titulo" lang={p.idioma === 'en' ? 'en' : undefined}>
          {p.titulo}
        </h1>
        {p.resumen ? (
          <p className="bajada" style={{ marginTop: 22, maxWidth: '58ch' }}>
            {p.resumen}
          </p>
        ) : null}
        <div className="contacto">
          {p.url ? (
            <a className="boton boton--lleno" href={p.url} target="_blank" rel="noopener noreferrer">
              {p.tipo === 'ponencia' ? 'Ver el anuario' : `Leer en ${p.medio}`} <FlechaAfuera />
            </a>
          ) : null}
          {p.pdf ? (
            <a className="boton" href={p.pdf} target="_blank" rel="noopener noreferrer">
              <Documento /> Descargar PDF
            </a>
          ) : null}
          {p.enlace ? (
            <a className="boton boton--suave" href={p.enlace} target="_blank" rel="noopener noreferrer">
              Reseña en prensa <FlechaAfuera />
            </a>
          ) : null}
        </div>
        <dl className="datos ficha__datos">
          {filas.map((f) => (
            <div key={f.k}>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
        <div className="cita">
          <p className="rotulo">Cómo citar (APA 7)</p>
          <p dangerouslySetInnerHTML={{ __html: citaAPA(p, true) }} />
          <CopiarCita texto={citaAPA(p)} clase="boton boton--suave" etiqueta="Copiar cita" />
        </div>
      </div>
    </article>
  );
}
