// Inicio: la galería y, debajo, lo último, las publicaciones y una presentación breve.
import Link from 'next/link';
import Nota from '@/componentes/Nota';
import Portada from '@/componentes/Portada';
import { FlechaDerecha } from '@/componentes/Iconos';
import { fechaLarga, NOMBRES_TIPO } from '@/lib/formato';
import { nombreCategoria, principal, type ResumenNota } from '@/lib/novedades';
import type { Biblioteca } from '@/lib/tipos';

const EJES = [
  { numero: '01', titulo: 'Inteligencia artificial', detalle: 'Desarrollo e implementación de herramientas' },
  { numero: '02', titulo: 'Gestión', detalle: 'Dirección de operaciones gastronómicas' },
  { numero: '03', titulo: 'Derecho', detalle: 'Estudiante de Abogacía · Doctrina publicada en SAIJ' },
];

function lista(nombres: string[]) {
  if (nombres.length < 2) return nombres.join('');
  return `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;
}

export default function VistaInicio({ biblioteca, notas }: { biblioteca: Biblioteca; notas: ResumenNota[] }) {
  const { perfil, categorias, publicaciones, prensa, menciones } = biblioteca;
  const lider = principal(notas);
  const otras = notas.filter((n) => n.slug !== lider?.slug).slice(0, 3);
  const obras = publicaciones.filter((p) => p.tipo !== 'opinion').slice(0, 5);
  const medios = Array.from(new Set(prensa.map((p) => p.medio)));
  const cat = (s: string) => nombreCategoria(s, categorias);

  return (
    <>
      <Portada nombre={perfil.nombre} frase={perfil.frase} ubicacion={perfil.ubicacion} coordenadas={perfil.coordenadas} ejes={EJES} />

      <div className="inicio__papel" data-tema="papel">
        {lider ? (
          <section className="contenedor inicio__bloque" aria-labelledby="t-ultimo">
            <header className="encabezado" data-revelar>
              <p className="rotulo">Novedades IA</p>
              <h2 className="titulo-seccion" id="t-ultimo">
                Lo último
              </h2>
              <Link href="/novedades-ia" className="enlace">
                Ver todas <FlechaDerecha />
              </Link>
            </header>
            <div className="inicio__ultimo">
              <Nota nota={lider} categoria={cat(lider.categoria)} variante="principal" revelar={0} />
              <div className="inicio__secundarias">
                {otras.map((n, i) => (
                  <Nota key={n.slug} nota={n} categoria={cat(n.categoria)} variante="secundaria" imagen={i === 0} revelar={i + 1} />
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {obras.length ? (
          <section className="contenedor inicio__bloque" aria-labelledby="t-obras">
            <header className="encabezado" data-revelar>
              <p className="rotulo">Publicaciones</p>
              <h2 className="titulo-seccion" id="t-obras">
                Doctrina e investigación
              </h2>
              <Link href="/sobre-mi#publicaciones" className="enlace">
                Todas <FlechaDerecha />
              </Link>
            </header>
            <ol className="catalogo" role="list">
              {obras.map((p, i) => (
                <li key={p.slug} data-revelar style={{ ['--i' as string]: i }}>
                  <Link href={`/publicaciones/${p.slug}`}>
                    <span className="catalogo__anio">{p.fecha ? p.fecha.slice(0, 4) : 's. f.'}</span>
                    <span className="catalogo__titulo">
                      <span className="subrayar">{p.titulo}</span>
                    </span>
                    <span className="catalogo__medio">
                      {NOMBRES_TIPO[p.tipo]} · {p.medio}
                      {p.fecha && p.fecha.length > 4 ? ` · ${fechaLarga(p.fecha)}` : ''}
                    </span>
                    <FlechaDerecha />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <section className="contenedor inicio__bloque" aria-labelledby="t-sobre">
          <div className="inicio__sobre">
            <figure className="inicio__retrato" data-revelar>
              <img src={perfil.fotos.retratoChico} srcSet={`${perfil.fotos.retratoChico} 480w, ${perfil.fotos.retrato} 697w`} sizes="(max-width: 860px) 66vw, 30vw" alt={`Retrato de ${perfil.nombre}`} loading="lazy" decoding="async" width={697} height={1045} />
            </figure>
            <div className="inicio__sobre-texto" data-revelar style={{ ['--i' as string]: 1 }}>
              <p className="rotulo">Sobre mí</p>
              <h2 className="titular" id="t-sobre" style={{ marginTop: 14 }}>
                {perfil.rol}, estudiante de Abogacía y desarrollador de herramientas de inteligencia artificial.
              </h2>
              <p className="bajada">{perfil.bio[0]}</p>
              <Link href="/sobre-mi" className="enlace">
                Leer la biografía <FlechaDerecha />
              </Link>
              {medios.length || menciones.length ? (
                <div className="inicio__medios">
                  <p className="rotulo">Mencionado en</p>
                  <p>
                    {lista([...menciones.map((m) => m.institucion), ...medios])}.
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
