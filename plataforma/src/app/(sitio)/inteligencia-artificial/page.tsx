import type { Metadata } from 'next';
import Link from 'next/link';
import { DatosRed, LineaTiempoIA } from '@/componentes/IA';
import { Derecha } from '@/componentes/Iconos';
import { Filtrable } from '@/componentes/Interactivos';
import { obtenerFuentes, obtenerHitosIA, obtenerNoticias, obtenerProyectos } from '@/lib/contenido';
import { figuraSVG } from '@/lib/figuras';
import { haceCuanto } from '@/lib/formato';
import { portadaSVG } from '@/lib/portadas';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Inteligencia artificial',
  description: 'Novedades de inteligencia artificial resumidas desde fuentes oficiales, el laboratorio digital de Ezequiel Brunner con proyectos propios y una línea de tiempo interactiva de la IA.',
  alternates: { canonical: '/inteligencia-artificial' },
  openGraph: { title: 'Inteligencia artificial · Ezequiel Brunner', url: '/inteligencia-artificial' },
};

const TEMAS = ['OpenAI', 'ChatGPT', 'Claude', 'Gemini', 'Meta AI', 'Robótica', 'Automatización', 'IA y Derecho', 'IA y Gastronomía', 'IA y RR. HH.', 'Herramientas', 'Investigación', 'Impacto social'];

export default async function InteligenciaArtificial() {
  const [noticias, proyectos, hitos, fuentes] = await Promise.all([obtenerNoticias(), obtenerProyectos(), obtenerHitosIA(), obtenerFuentes()]);
  const notasIA = noticias.filter((n) => n.seccion === 'ia');
  const fuentesIA = fuentes.filter((f) => f.seccion === 'ia' && f.activa).map((f) => f.nombre);
  const ahora = new Date();

  return (
    <>
      <section className="ia-portada ancho" aria-labelledby="ia-titulo">
        <p className="rotulo">
          <span className="num">02</span>Sección
        </p>
        <h1 className="ia-titulo" id="ia-titulo" style={{ marginTop: 18 }}>
          Inteligencia
          <br />
          <span className="tenue">artificial</span>
        </h1>
        <DatosRed />
      </section>
      <div className="ia-contenido">
        <section className="banda" aria-labelledby="ia-noticias" style={{ paddingTop: 'clamp(40px,6vw,80px)' }}>
          <div className="ancho">
            <div className="cabecera-banda">
              <h2 className="titulo-seccion" id="ia-noticias">
                Novedades
              </h2>
              <p className="rotulo">Fuentes oficiales · resumen propio</p>
            </div>
            <Filtrable objetivo="grilla-ia" item=".nota-ia" chips={[{ valor: 'Todo', etiqueta: 'Todo' }, ...TEMAS.map((t) => ({ valor: t, etiqueta: t }))]} etiqueta="Temas" claseChips="chips ia-temas" />
            {notasIA.length ? (
              <div className="grilla-ia" id="grilla-ia">
                {notasIA.map((n) => (
                  <Link className="nota-ia" href={`/actualidad/${n.slug}`} key={n.slug} data-tema={n.temas.join('|')} data-texto={`${n.titulo} ${n.resumen}`} data-cursor="Leer">
                    <div className="img" dangerouslySetInnerHTML={{ __html: portadaSVG(n.slug, 'Inteligencia artificial') }} />
                    <div className="meta">
                      <span className="fuente">{n.fuente}</span>
                      <span>{haceCuanto(n.publicadaEn, ahora)}</span>
                    </div>
                    <h3>{n.titulo}</h3>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="vacio-oscuro" id="grilla-ia">
                <strong>Las novedades de IA se cargan automáticamente.</strong>
                <span>Cada nota nueva de las fuentes se resume con palabras propias, se clasifica por tema y pasa por revisión antes de publicarse.</span>
                <span className="fuentes">Fuentes: {fuentesIA.join(' · ')}</span>
              </div>
            )}
          </div>
        </section>

        <section className="banda" aria-labelledby="lab-titulo" style={{ paddingTop: 0 }}>
          <div className="ancho">
            <div className="cabecera-banda">
              <div>
                <p className="rotulo">Proyectos, aplicaciones y experimentos propios</p>
                <h2 className="titulo-seccion" id="lab-titulo" style={{ marginTop: 16 }}>
                  Laboratorio
                  <br />
                  digital
                </h2>
              </div>
              <p style={{ maxWidth: '30em', color: 'var(--plata)' }}>
                Herramientas que diseñé y desarrollé para problemas reales de la operación, el derecho y la información. Algunas funcionan todos los días; otras son prototipos.
              </p>
            </div>
            <div className="laboratorio">
              {proyectos.map((p) => (
                <Link className="proyecto" href={`/inteligencia-artificial/laboratorio/${p.slug}`} key={p.slug} data-cursor="Abrir">
                  <div className="cab">
                    <span>
                      {p.tipo} · {p.anio}
                    </span>
                    <span className={`estado${/funcionamiento|Publicado/.test(p.estado) ? ' vivo' : ''}`}>{p.estado}</span>
                  </div>
                  <div className="fig" dangerouslySetInnerHTML={{ __html: figuraSVG(p.figura) }} />
                  <h3>{p.nombre}</h3>
                  <p>{p.resumen}</p>
                  <span className="abrir">
                    Ver proyecto <Derecha />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="banda" aria-labelledby="historia-titulo" style={{ paddingTop: 0 }}>
          <div className="ancho">
            <LineaTiempoIA hitos={hitos} />
          </div>
        </section>
      </div>
    </>
  );
}
