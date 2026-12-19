import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Copiar, Flecha, Izquierda } from '@/componentes/Iconos';
import { BotonCopiar } from '@/componentes/Interactivos';
import JsonLd from '@/componentes/JsonLd';
import { metaPublicacion } from '@/componentes/Piezas';
import { citaAPA } from '@/lib/citas';
import { obtenerPublicacion, obtenerPublicaciones } from '@/lib/contenido';
import { fechaLarga, NOMBRES_TIPO } from '@/lib/formato';
import { grafo, migas, publicacionAcademica } from '@/lib/seo';

export const revalidate = 300;

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await obtenerPublicaciones()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await obtenerPublicacion((await params).slug);
  if (!p) return { title: 'Publicación no encontrada', robots: { index: false } };
  const descripcion = p.resumen ?? `${NOMBRES_TIPO[p.tipo]} de Ezequiel Brunner publicada en ${p.medio}${p.fecha ? ` (${fechaLarga(p.fecha)})` : ''}.`;
  // metadatos de Google Académico (Highwire Press)
  const academico: Record<string, string> = {
    citation_title: p.titulo,
    citation_author: 'Brunner, Germán Ezequiel',
    citation_language: p.idioma === 'en' ? 'en' : 'es',
    citation_publisher: p.medio,
  };
  if (p.fecha) academico.citation_publication_date = p.fecha.replace(/-/g, '/');
  if (p.pdf) academico.citation_pdf_url = p.pdf;
  if (p.tipo === 'ponencia') academico.citation_conference_title = p.medio;
  return {
    title: p.titulo,
    description: descripcion.slice(0, 200),
    // las opiniones tienen su página principal en Actualidad (La mirada de Ezequiel)
    alternates: { canonical: p.tipo === 'opinion' ? `/actualidad/${p.slug}` : `/publicaciones/${p.slug}` },
    authors: [{ name: 'Ezequiel Brunner' }],
    openGraph: { type: 'article', title: p.titulo, description: descripcion, url: `/publicaciones/${p.slug}`, authors: ['Ezequiel Brunner'] },
    other: academico,
  };
}

export default async function Publicacion({ params }: Params) {
  const { slug } = await params;
  const p = await obtenerPublicacion(slug);
  if (!p) notFound();
  const todas = await obtenerPublicaciones();
  const datos: [string, string][] = [
    ['Tipo', NOMBRES_TIPO[p.tipo] + (p.subtipo ? ` · ${p.subtipo}` : '')],
    ['Publicado en', p.medio],
    ['Fecha', p.fecha ? fechaLarga(p.fecha) : 'Sin fecha registrada'],
    ...(p.codigo ? ([['Código', p.codigo]] as [string, string][]) : []),
    ['Tema', p.etiquetas.join(', ')],
    ['Idioma', p.idioma === 'en' ? 'Inglés' : 'Castellano'],
    ...(p.distincion ? ([['Distinción', p.distincion]] as [string, string][]) : []),
  ];
  const relacionadas = todas.filter((x) => x.slug !== slug && x.etiquetas.some((t) => p.etiquetas.includes(t))).slice(0, 3);

  return (
    <>
      <article className="ficha ancho">
        <Link className="rotulo" href="/ezequiel-brunner#biblioteca">
          <Izquierda /> Doctrina y publicaciones
        </Link>
        <h1>{p.titulo}</h1>
        <div className="ficha-cuerpo">
          <div>
            {p.resumen ? <p className="resumen-pub">{p.resumen}</p> : <p className="resumen-pub" style={{ color: 'var(--plata)' }}>El texto completo está en {p.medio}.</p>}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 26 }}>
              <a className="boton lleno" href={p.url} target="_blank" rel="noopener noreferrer" data-magnetico="">
                {p.enlace ? p.enlace : `Leer en ${p.medio}`} <Flecha />
              </a>
              {p.pdf ? (
                <a className="boton" href={p.pdf} download>
                  Descargar PDF
                </a>
              ) : null}
            </div>
            <div className="cita">
              <p className="rotulo" style={{ marginBottom: 10 }}>
                Cómo citar · APA 7.ª ed.
              </p>
              <p id="cita-texto" dangerouslySetInnerHTML={{ __html: citaAPA(p, true) }} />
              <div className="acciones">
                <BotonCopiar texto={citaAPA(p)} mensaje="Cita copiada">
                  <Copiar /> Copiar cita
                </BotonCopiar>
              </div>
            </div>
          </div>
          <dl className="ficha-datos">
            {datos.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        {relacionadas.length ? (
          <section style={{ marginTop: 64 }}>
            <p className="rotulo" style={{ marginBottom: 8 }}>
              Relacionadas
            </p>
            <div className="estante">
              {relacionadas.map((r) => (
                <article className="ficha-pub" key={r.slug}>
                  <p className="tipo">{NOMBRES_TIPO[r.tipo]}</p>
                  <div>
                    <h3>
                      <Link href={`/publicaciones/${r.slug}`}>{r.titulo}</Link>
                    </h3>
                    <p className="det">{metaPublicacion(r)}</p>
                  </div>
                  <div className="acciones">
                    <Link className="mini" href={`/publicaciones/${r.slug}`}>
                      Ficha
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </article>
      <div style={{ height: 'clamp(64px,8vw,120px)' }} />
      <JsonLd datos={grafo(publicacionAcademica(p), migas([{ nombre: 'Inicio', ruta: '/' }, { nombre: 'Publicaciones', ruta: '/publicaciones' }, { nombre: p.titulo, ruta: `/publicaciones/${p.slug}` }]))} />
    </>
  );
}
