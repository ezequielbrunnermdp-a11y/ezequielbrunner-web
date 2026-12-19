import Link from 'next/link';
import { Derecha, Flecha } from '@/componentes/Iconos';
import { ControlesTira, VistaPreviaIndice } from '@/componentes/Interactivos';
import { ListaMirada, piezasMirada } from '@/componentes/Piezas';
import Portada from '@/componentes/Portada';
import { obtenerAcademicas, obtenerArticulos, obtenerOpiniones, obtenerPerfil } from '@/lib/contenido';
import { fechaCorta, fechaLarga, NOMBRES_TIPO } from '@/lib/formato';
import { portadaSVG } from '@/lib/portadas';

export const revalidate = 300;

export const metadata = { alternates: { canonical: '/' } };

const FILAS = [
  { href: '/actualidad', clave: 'actualidad', num: '01', nombre: 'Actualidad', desc: 'Noticias de Argentina y del mundo, derecho, economía y empresas, con análisis propio.' },
  { href: '/inteligencia-artificial', clave: 'inteligencia-artificial', num: '02', nombre: 'Inteligencia artificial', desc: 'Novedades, un laboratorio de desarrollos propios y la historia de la IA.' },
  { href: '/ezequiel-brunner', clave: 'ezequiel-brunner', num: '03', nombre: 'Ezequiel Brunner', desc: 'Trayectoria, doctrina y publicaciones, menciones académicas y prensa.' },
];

const PREVIAS = {
  actualidad: portadaSVG('actualidad-indice', 'Argentina'),
  'inteligencia-artificial': portadaSVG('ia-indice', 'Inteligencia artificial'),
  'ezequiel-brunner': '<img src="/img/retrato-bn-480.webp" alt="">',
};

export default async function Inicio() {
  const [perfil, opiniones, articulos, academicas] = await Promise.all([obtenerPerfil(), obtenerOpiniones(), obtenerArticulos(), obtenerAcademicas()]);
  const mirada = piezasMirada(articulos, opiniones);
  const destacada = mirada[0];

  return (
    <>
      <Portada nombre={perfil.nombre} frase={perfil.frase} areas={perfil.areas} ubicacion={perfil.ubicacion} coordenadas={perfil.coordenadas} />

      <section className="banda" id="indice" aria-label="Secciones">
        <div className="ancho">
          <p className="rotulo aparece" style={{ marginBottom: 28 }}>
            Tres universos
          </p>
          <div className="indice">
            {FILAS.map((f) => (
              <Link className="indice-fila" href={f.href} key={f.href} data-vista-previa={f.clave} data-cursor="Entrar">
                <span className="indice-num">{f.num}</span>
                <span className="indice-nombre">{f.nombre}</span>
                <span className="indice-desc">{f.desc}</span>
                <span className="indice-ir">
                  <Flecha />
                </span>
              </Link>
            ))}
          </div>
        </div>
        <VistaPreviaIndice previas={PREVIAS} />
      </section>

      {destacada ? (
        <section className="banda" aria-labelledby="mirada-titulo" style={{ paddingTop: 0 }}>
          <div className="ancho mirada">
            <div className="aparece">
              <p className="rotulo" id="mirada-titulo">
                La mirada de Ezequiel
              </p>
              <blockquote className="mirada-cita" style={{ marginTop: 22 }}>
                «{destacada.titulo}»
              </blockquote>
              <div className="mirada-meta">
                <span>
                  {destacada.subtipo} · {destacada.medio} · {fechaLarga(destacada.fecha)}
                </span>
                <Link className="boton" href={`/actualidad/${destacada.slug}`} data-magnetico="">
                  Leer <Derecha />
                </Link>
              </div>
            </div>
            <div className="aparece">
              <ListaMirada piezas={mirada.slice(1, 5)} />
            </div>
          </div>
        </section>
      ) : null}

      <section className="banda" aria-labelledby="pubs-titulo" style={{ paddingTop: 0 }}>
        <div className="ancho">
          <div className="cabecera-banda">
            <div>
              <p className="rotulo">
                <span className="num">03</span>Doctrina y publicaciones
              </p>
              <h2 className="titulo-seccion" id="pubs-titulo" style={{ marginTop: 16 }}>
                Biblioteca
              </h2>
            </div>
            <ControlesTira objetivo="tira-publicaciones" />
          </div>
          <div className="tira" id="tira-publicaciones" tabIndex={0} aria-label="Publicaciones">
            {academicas.map((p) => (
              <Link className="lomo" href={`/publicaciones/${p.slug}`} key={p.slug} data-cursor="Ficha">
                <span className="tipo">
                  {NOMBRES_TIPO[p.tipo]}
                  {p.distincion ? ` · ${p.distincion}` : ''}
                </span>
                <span className="t">{p.titulo}</span>
                <span className="m">
                  <span>{p.medio}</span>
                  <span>{p.fecha ? fechaCorta(p.fecha) : (p.codigo ?? '')}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
