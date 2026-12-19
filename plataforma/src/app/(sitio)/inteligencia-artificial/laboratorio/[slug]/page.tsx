import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DemoRanking } from '@/componentes/IA';
import { Izquierda } from '@/componentes/Iconos';
import JsonLd from '@/componentes/JsonLd';
import { obtenerProyecto, obtenerProyectos } from '@/lib/contenido';
import { figuraSVG } from '@/lib/figuras';
import { grafo, migas, proyecto as proyectoLd } from '@/lib/seo';

export const revalidate = 300;

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await obtenerProyectos()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await obtenerProyecto((await params).slug);
  if (!p) return { title: 'Proyecto no encontrado', robots: { index: false } };
  return {
    title: `${p.nombre} · Laboratorio digital`,
    description: p.resumen,
    alternates: { canonical: `/inteligencia-artificial/laboratorio/${p.slug}` },
  };
}

export default async function Proyecto({ params }: Params) {
  const { slug } = await params;
  const p = await obtenerProyecto(slug);
  if (!p) notFound();
  const vivo = /funcionamiento|Publicado/.test(p.estado);
  return (
    <>
      <article className="ficha-proyecto ancho">
        <Link className="rotulo" href="/inteligencia-artificial#lab-titulo">
          <Izquierda /> Laboratorio digital
        </Link>
        <h1>{p.nombre}</h1>
        <p className="ia-datos">
          <span>
            <b>{p.tipo}</b>
          </span>
          <span>{p.anio}</span>
          <span className={`estado${vivo ? ' vivo' : ''}`}>{p.estado}</span>
        </p>
        <div className="ficha-grilla">
          <div>
            <div className="fig-grande" dangerouslySetInnerHTML={{ __html: figuraSVG(p.figura) }} />
          </div>
          <div>
            <p className="resumen-pub">{p.resumen}</p>
            <p style={{ marginTop: 18, color: 'var(--plata)' }}>{p.detalle}</p>
            <ul className="lista-funciones" style={{ marginTop: 28 }}>
              {p.funciones.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <p className="nota-pequena" style={{ marginTop: 22 }}>
              Tecnología: {p.tecnologia.join(' · ')}
            </p>
            {p.demo === 'ranking' ? <DemoRanking /> : null}
          </div>
        </div>
      </article>
      <div style={{ height: 'clamp(64px,8vw,120px)' }} />
      <JsonLd datos={grafo(proyectoLd(p), migas([{ nombre: 'Inicio', ruta: '/' }, { nombre: 'Inteligencia artificial', ruta: '/inteligencia-artificial' }, { nombre: p.nombre, ruta: `/inteligencia-artificial/laboratorio/${p.slug}` }]))} />
    </>
  );
}
