import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Flecha, Izquierda } from '@/componentes/Iconos';
import { Compartir, ProgresoLectura } from '@/componentes/Interactivos';
import JsonLd from '@/componentes/JsonLd';
import { piezasMirada, tarjetaDeNoticia, tarjetaDePieza, TarjetaNota } from '@/componentes/Piezas';
import { obtenerArticulo, obtenerArticulos, obtenerNoticia, obtenerNoticias, obtenerOpiniones } from '@/lib/contenido';
import { SITIO_URL } from '@/lib/config';
import { fechaHoraArgentina, fechaLarga, minutosLectura } from '@/lib/formato';
import { markdownAHtml, textoPlano } from '@/lib/markdown';
import { portadaSVG } from '@/lib/portadas';
import { articuloPropio, grafo, migas, noticia as noticiaLd, opinion as opinionLd } from '@/lib/seo';

export const revalidate = 300;

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const [opiniones, articulos, noticias] = await Promise.all([obtenerOpiniones(), obtenerArticulos(), obtenerNoticias()]);
  return [...articulos, ...opiniones, ...noticias].map((x) => ({ slug: x.slug }));
}

async function resolver(slug: string) {
  const articulo = await obtenerArticulo(slug);
  if (articulo) return { tipo: 'articulo' as const, articulo };
  const opinion = (await obtenerOpiniones()).find((o) => o.slug === slug);
  if (opinion) return { tipo: 'opinion' as const, opinion };
  const noticia = await obtenerNoticia(slug);
  if (noticia) return { tipo: 'noticia' as const, noticia };
  return null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const r = await resolver(slug);
  if (!r) return { title: 'Nota no encontrada', robots: { index: false } };
  const url = `/actualidad/${slug}`;
  if (r.tipo === 'articulo') {
    const a = r.articulo;
    return {
      title: a.titulo,
      description: a.bajada || textoPlano(a.cuerpo).slice(0, 160),
      alternates: { canonical: url },
      authors: [{ name: 'Ezequiel Brunner', url: SITIO_URL }],
      openGraph: { type: 'article', title: a.titulo, description: a.bajada, url, publishedTime: a.publicadoEn, authors: ['Ezequiel Brunner'], images: a.portada ? [a.portada] : undefined },
    };
  }
  if (r.tipo === 'opinion') {
    const o = r.opinion;
    return {
      title: o.titulo,
      description: `${o.subtipo ?? 'Opinión'} de Ezequiel Brunner publicada en ${o.medio}${o.fecha ? ` (${fechaLarga(o.fecha)})` : ''}.`,
      alternates: { canonical: url },
      authors: [{ name: 'Ezequiel Brunner', url: SITIO_URL }],
      openGraph: { type: 'article', title: o.titulo, url, authors: ['Ezequiel Brunner'] },
    };
  }
  const n = r.noticia;
  return {
    title: n.titulo,
    description: n.resumen.slice(0, 180),
    alternates: { canonical: url },
    openGraph: { type: 'article', title: n.titulo, description: n.resumen, url, publishedTime: n.publicadaEn },
  };
}

export default async function Nota({ params }: Params) {
  const { slug } = await params;
  const r = await resolver(slug);
  if (!r) notFound();
  const url = `${SITIO_URL}/actualidad/${slug}`;
  const [opiniones, articulos, noticias] = await Promise.all([obtenerOpiniones(), obtenerArticulos(), obtenerNoticias()]);
  const mirada = piezasMirada(articulos, opiniones);

  let titulo: string;
  let cabeza: React.ReactNode;
  let lado: React.ReactNode;
  let cuerpo: React.ReactNode;
  let tema: string;
  let ld: object;
  let relacionadas = mirada.filter((m) => m.slug !== slug).slice(0, 3).map(tarjetaDePieza);

  if (r.tipo === 'articulo') {
    const a = r.articulo;
    titulo = a.titulo;
    tema = 'Opinión';
    const minutos = minutosLectura(textoPlano(a.cuerpo));
    cabeza = (
      <>
        <span className="etiqueta">La mirada de Ezequiel · {a.categoria || 'Opinión'}</span>
        <h1>{a.titulo}</h1>
        {a.bajada ? <p className="bajada">{a.bajada}</p> : null}
      </>
    );
    lado = (
      <>
        <span>
          <b>Autor</b>
          <br />
          Ezequiel Brunner
        </span>
        <span>
          <b>Publicado</b>
          <br />
          {fechaLarga(a.publicadoEn.slice(0, 10))}
        </span>
        <span>
          <b>Lectura</b>
          <br />
          {minutos} {minutos === 1 ? 'minuto' : 'minutos'}
        </span>
      </>
    );
    cuerpo = <div className="cuerpo-articulo" dangerouslySetInnerHTML={{ __html: markdownAHtml(a.cuerpo) }} />;
    ld = articuloPropio(a);
  } else if (r.tipo === 'opinion') {
    const o = r.opinion;
    titulo = o.titulo;
    tema = 'Opinión';
    cabeza = (
      <>
        <span className="etiqueta">La mirada de Ezequiel · {o.subtipo ?? 'Opinión'}</span>
        <h1>{o.titulo}</h1>
        <p className="bajada">
          {o.subtipo ?? 'Texto de opinión'} de Ezequiel Brunner publicado en {o.medio}.
        </p>
      </>
    );
    lado = (
      <>
        <span>
          <b>Autor</b>
          <br />
          Ezequiel Brunner
        </span>
        <span>
          <b>Publicado en</b>
          <br />
          {o.medio}
        </span>
        <span>
          <b>Fecha</b>
          <br />
          {o.fecha ? fechaLarga(o.fecha) : 'Sin fecha registrada'}
        </span>
        <span>
          <b>Tema</b>
          <br />
          {o.etiquetas.join(', ')}
        </span>
      </>
    );
    cuerpo = (
      <>
        <p>
          Este texto se publicó originalmente en <strong>{o.medio}</strong>. Por respeto a la publicación original, acá se presenta su ficha y el enlace al texto completo.
        </p>
        <a className="boton lleno ir-original" href={o.url} target="_blank" rel="noopener noreferrer" data-magnetico="">
          Leer el texto completo en {o.medio} <Flecha />
        </a>
      </>
    );
    ld = opinionLd(o);
  } else {
    const n = r.noticia;
    titulo = n.titulo;
    tema = n.categoria;
    cabeza = (
      <>
        <span className="etiqueta externa">{n.seccion === 'ia' ? 'Inteligencia artificial' : n.categoria} · Resumen</span>
        <h1>{n.titulo}</h1>
      </>
    );
    lado = (
      <>
        <span>
          <b>Fuente</b>
          <br />
          {n.fuente}
        </span>
        {n.autorOriginal ? (
          <span>
            <b>Autor de la nota</b>
            <br />
            {n.autorOriginal}
          </span>
        ) : null}
        <span>
          <b>Publicada</b>
          <br />
          {fechaHoraArgentina(n.publicadaEn)}
        </span>
        <span>
          <b>Lectura</b>
          <br />1 minuto
        </span>
      </>
    );
    cuerpo = (
      <>
        <p>{n.resumen}</p>
        <p className="sello-ia">{n.resumenIA ? 'Resumen elaborado con asistencia de IA y revisado' : 'Resumen propio'} · fuente: {n.fuente}</p>
        <p className="mono" style={{ fontSize: 13, color: 'var(--tinta-2)', marginTop: 14 }}>
          Este resumen no reemplaza a la nota original ni se atribuye a Ezequiel Brunner.
        </p>
        <a className="boton lleno ir-original" href={n.fuenteUrl} target="_blank" rel="noopener noreferrer">
          Leer la nota en {n.fuente} <Flecha />
        </a>
      </>
    );
    ld = noticiaLd(n);
    const mismas = noticias.filter((x) => x.slug !== slug && (x.categoria === n.categoria || x.temas.some((t) => n.temas.includes(t)))).slice(0, 3);
    if (mismas.length) relacionadas = mismas.map((x) => tarjetaDeNoticia(x));
  }

  return (
    <>
      <ProgresoLectura />
      <div className="papel">
        <article className="articulo ancho">
          <div className="articulo-cabeza">
            <Link className="rotulo" href="/actualidad">
              <Izquierda /> Actualidad
            </Link>
            {cabeza}
          </div>
          <div className="articulo-imagen" data-portada-destino="" dangerouslySetInnerHTML={{ __html: portadaSVG(slug, r.tipo === 'noticia' ? tema : 'Opinión') }} />
          <div className="articulo-cuerpo">
            <aside className="lado">
              {lado}
              <Compartir titulo={titulo} url={url} />
            </aside>
            <div className="texto">{cuerpo}</div>
          </div>
          {relacionadas.length ? (
            <section style={{ borderTop: '1px solid var(--tinta)', padding: '32px 0 64px' }}>
              <p className="rotulo" style={{ marginBottom: 8 }}>
                Relacionadas
              </p>
              <div className="grilla-notas">
                {relacionadas.map((d) => (
                  <TarjetaNota d={d} key={d.slug} />
                ))}
              </div>
            </section>
          ) : null}
        </article>
      </div>
      <JsonLd datos={grafo(ld, migas([{ nombre: 'Inicio', ruta: '/' }, { nombre: 'Actualidad', ruta: '/actualidad' }, { nombre: titulo, ruta: `/actualidad/${slug}` }]))} />
    </>
  );
}
