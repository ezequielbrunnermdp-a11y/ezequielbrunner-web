import type { Metadata } from 'next';
import Link from 'next/link';
import { Info } from '@/componentes/Iconos';
import { Filtrable } from '@/componentes/Interactivos';
import { ListaMirada, piezasMirada, tarjetaDeNoticia, tarjetaDePieza, TarjetaNota } from '@/componentes/Piezas';
import { obtenerArticulos, obtenerFuentes, obtenerNoticias, obtenerOpiniones } from '@/lib/contenido';
import { hoyEnArgentina } from '@/lib/formato';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Actualidad',
  description: 'Noticias de Argentina y del mundo, derecho y jurisprudencia, economía, empresas y gastronomía, resumidas con palabras propias y con enlace a cada fuente. Y la mirada de Ezequiel Brunner.',
  alternates: { canonical: '/actualidad' },
  openGraph: { title: 'Actualidad · Ezequiel Brunner', url: '/actualidad' },
};

const CATEGORIAS = ['Argentina', 'Internacional', 'Derecho y jurisprudencia', 'Reformas legislativas', 'Economía', 'Empresas', 'Gastronomía', 'Sociedad'];

export default async function Actualidad() {
  const [noticias, opiniones, articulos, fuentes] = await Promise.all([obtenerNoticias(), obtenerOpiniones(), obtenerArticulos(), obtenerFuentes()]);
  const ahora = new Date();
  const externas = noticias.filter((n) => n.seccion === 'actualidad').map((n) => tarjetaDeNoticia(n, ahora));
  const mirada = piezasMirada(articulos, opiniones);
  const principal = externas[0] ?? (mirada[0] ? tarjetaDePieza(mirada[0]) : null);
  const resto = externas.slice(1);
  const activas = fuentes.filter((f) => f.seccion === 'actualidad' && f.activa).map((f) => f.nombre);
  const chips = [{ valor: 'Todo', etiqueta: 'Todo' }, ...CATEGORIAS.map((c) => ({ valor: c, etiqueta: c }))];

  return (
    <>
      <div className="papel">
        <header className="cabezal ancho">
          <div className="cabezal-fila">
            <span>{hoyEnArgentina(ahora)}</span>
            <span>Mar del Plata · Argentina</span>
            <span>Sección 01</span>
          </div>
          <h1 className="cabezal-nombre">
            Actualidad<em>.</em>
          </h1>
          <p className="cabezal-bajada">Lo que pasa en Argentina y en el mundo, resumido con palabras propias y con enlace a cada fuente. Y, separado, el análisis de Ezequiel Brunner.</p>
        </header>
        <div className="ancho">
          <Filtrable
            objetivo="grilla-actualidad"
            item=".nota-tarjeta"
            chips={chips}
            etiqueta="Temas"
            buscador={{ placeholder: 'Buscar en Actualidad' }}
            extra={
              <a className="ir-mirada" href="#titulo-mirada">
                La mirada de Ezequiel ↓
              </a>
            }
          />
          {principal ? <TarjetaNota d={principal} grande /> : null}
          {resto.length ? (
            <div className="grilla-notas" id="grilla-actualidad">
              {resto.map((d) => (
                <TarjetaNota d={d} key={d.slug} />
              ))}
            </div>
          ) : (
            <div className="vacio" id="grilla-actualidad" style={{ margin: '32px 0' }}>
              <strong>Las noticias externas se cargan solas.</strong>
              <span>El sistema revisa fuentes autorizadas, descarta duplicados, clasifica cada nota y escribe un resumen propio con enlace a la fuente. Acá se muestran después de la revisión editorial.</span>
              <span className="fuentes">Fuentes configuradas: {activas.join(' · ')}</span>
            </div>
          )}
          <p className="aviso-editorial">
            <Info />
            <span>
              Las notas externas están resumidas con palabras propias, con asistencia de inteligencia artificial y revisión editorial, y enlazan a su fuente original; no se copian artículos ni fotos de terceros. Las opiniones de Ezequiel Brunner están marcadas como tales y se publican en «La mirada de Ezequiel».
            </span>
          </p>
        </div>
      </div>
      <section className="mirada-bloque banda" aria-labelledby="titulo-mirada">
        <div className="ancho">
          <p className="rotulo">
            <span className="num">01</span>Opinión y análisis
          </p>
          <h2 className="titulo-mirada" id="titulo-mirada" style={{ margin: '18px 0 40px' }}>
            La mirada
            <br />
            <em>de Ezequiel</em>
          </h2>
          <ListaMirada piezas={mirada} />
          <p style={{ marginTop: 28 }}>
            <Link className="boton" href="/publicaciones">
              Ver todas las publicaciones
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
