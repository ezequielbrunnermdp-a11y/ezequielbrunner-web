// Sobre mí: biografía editorial en capítulos. Todo sale de los datos verificados
// (perfil, trayectoria, proyectos, publicaciones, menciones y prensa); nada se redacta de más.
import Cronologia from '@/componentes/Cronologia';
import { FlechaAfuera, FlechaDerecha, Correo } from '@/componentes/Iconos';
import Indice from '@/componentes/Indice';
import Obras from '@/componentes/Obras';
import { fechaCorta, fechaLarga } from '@/lib/formato';
import type { Biblioteca, Hito, Proyecto } from '@/lib/tipos';

const CAPITULOS = [
  { id: 'presentacion', numero: '01', titulo: 'Presentación' },
  { id: 'gastronomia', numero: '02', titulo: 'Gastronomía y equipos' },
  { id: 'tecnologia', numero: '03', titulo: 'Tecnología e IA' },
  { id: 'derecho', numero: '04', titulo: 'Derecho' },
  { id: 'publicaciones', numero: '05', titulo: 'Publicaciones' },
  { id: 'menciones', numero: '06', titulo: 'Menciones y prensa' },
  { id: 'cronologia', numero: '07', titulo: 'Cronología' },
  { id: 'hoy', numero: '08', titulo: 'Hoy' },
];

const ACTIVOS = /funcionamiento|publicado/i;

function Capitulo({ id, numero, titulo, children }: { id: string; numero: string; titulo: string; children: React.ReactNode }) {
  return (
    <section id={id} className="capitulo" aria-labelledby={`t-${id}`}>
      <header className="capitulo__cabeza" data-revelar>
        <p className="rotulo">{numero}</p>
        <h2 className="titulo-seccion" id={`t-${id}`}>
          {titulo}
        </h2>
      </header>
      {children}
    </section>
  );
}

function Roles({ hitos }: { hitos: Hito[] }) {
  return (
    <div className="roles">
      {hitos.map((h, i) => (
        <div key={h.id} className="rol" data-revelar style={{ ['--i' as string]: i % 4 }}>
          <span className="rol__cuando">{h.cuando}</span>
          <div>
            <h3>{h.titulo}</h3>
            <p>{h.texto}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Proyectos({ proyectos }: { proyectos: Proyecto[] }) {
  const ordenados = [...proyectos.filter((p) => ACTIVOS.test(p.estado)), ...proyectos.filter((p) => !ACTIVOS.test(p.estado))];
  return (
    <div className="proyectos">
      {ordenados.map((p) => (
        <details key={p.slug} className="proyecto">
          <summary>
            <span className="proyecto__nombre">{p.nombre}</span>
            <span className="proyecto__estado" data-activo={ACTIVOS.test(p.estado) ? '1' : '0'}>
              {p.estado}
            </span>
            <FlechaDerecha />
            <span className="proyecto__resumen">{p.resumen}</span>
          </summary>
          <div className="proyecto__detalle">
            <p className="rotulo">
              {p.tipo} · {p.anio}
            </p>
            {p.detalle ? <p style={{ marginTop: 10 }}>{p.detalle}</p> : null}
            {p.funciones.length ? (
              <ul>
                {p.funciones.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            ) : null}
            {p.tecnologia.length ? <p style={{ marginTop: 10 }}>Tecnología: {p.tecnologia.join(', ')}.</p> : null}
          </div>
        </details>
      ))}
    </div>
  );
}

export default function VistaSobreMi({ biblioteca }: { biblioteca: Biblioteca }) {
  const { perfil, trayectoria, proyectos, publicaciones, menciones, prensa } = biblioteca;
  const gastronomia = trayectoria.filter((h) => ['Gastronomía', 'Empresa'].includes(h.ambito) || (h.ambito === 'Formación' && /gastron/i.test(h.titulo + h.texto)));
  const derecho = trayectoria.filter((h) => h.ambito === 'Derecho');
  const abogacia = trayectoria.find((h) => h.id === 'abogacia');
  const actual = trayectoria.filter((h) => h.ambito === 'Gastronomía').slice(-1)[0];
  const enMarcha = proyectos.filter((p) => ACTIVOS.test(p.estado) || /mvp/i.test(p.estado));
  const ultimaObra = publicaciones.find((p) => p.tipo === 'doctrina' && p.fecha && p.fecha.length >= 7);
  const anios = perfil.datos.find((d) => d.k === 'Gastronomía')?.v;

  return (
    <div className="pagina bio" data-tema="papel">
      <header className="contenedor bio__cabeza">
        <div className="bio__presenta">
          <p className="rotulo">Sobre mí</p>
          <h1 className="bio__nombre">{perfil.nombre}</h1>
          <p className="bio__lead">
            {perfil.rol}, estudiante de Abogacía en la Universidad Kennedy y desarrollador de herramientas de inteligencia artificial, en {perfil.ubicacion.split(',')[0]}.
          </p>
        </div>
        <figure className="bio__foto">
          <img src={perfil.fotos.retrato} srcSet={`${perfil.fotos.retratoChico} 480w, ${perfil.fotos.retrato} 697w`} sizes="(max-width: 860px) 75vw, 30vw" alt={`Retrato de ${perfil.nombre}`} width={697} height={1045} fetchPriority="high" />
          <figcaption className="rotulo">{perfil.nombreCompleto}</figcaption>
        </figure>
      </header>

      <div className="contenedor bio__cuerpo">
        <Indice capitulos={CAPITULOS} />
        <div className="capitulos">
          <Capitulo {...CAPITULOS[0]}>
            {perfil.bio.map((p, i) => (
              <p key={i} className="capitulo__texto" data-revelar>
                {p}
              </p>
            ))}
            <dl className="datos" data-revelar>
              {perfil.datos.map((d) => (
                <div key={d.k}>
                  <dt>{d.k}</dt>
                  <dd>{d.v}</dd>
                </div>
              ))}
            </dl>
          </Capitulo>

          <Capitulo {...CAPITULOS[1]}>
            {anios ? (
              <p className="capitulo__texto" data-revelar>
                {anios}. Del servicio en espectáculos en vivo a la gerencia: sucursales, producción, eventos de gran escala y la organización diaria de equipos.
              </p>
            ) : null}
            <Roles hitos={gastronomia} />
            <div className="fotos">
              <figure data-revelar>
                <img src="/img/equipo-bn-1080.webp" srcSet="/img/equipo-bn-640.webp 640w, /img/equipo-bn-1080.webp 1080w" sizes="(max-width: 960px) 55vw, 34vw" alt="Equipo de Puerto de Palos en Bendu Arena, frente al escenario." loading="lazy" decoding="async" width={1080} height={720} />
                <figcaption>Equipo de Puerto de Palos en Bendu Arena.</figcaption>
              </figure>
              <figure data-revelar style={{ ['--i' as string]: 1 }}>
                <img src="/img/operacion-bn-1080.webp" srcSet="/img/operacion-bn-640.webp 640w, /img/operacion-bn-1080.webp 1080w" sizes="(max-width: 960px) 40vw, 25vw" alt={`${perfil.nombre} coordina a dos integrantes del equipo durante un evento.`} loading="lazy" decoding="async" width={1080} height={720} />
                <figcaption>Coordinación durante un evento.</figcaption>
              </figure>
            </div>
          </Capitulo>

          <Capitulo {...CAPITULOS[2]}>
            {perfil.bio[2] ? (
              <p className="capitulo__texto" data-revelar>
                {perfil.bio[2]}
              </p>
            ) : null}
            <p className="capitulo__texto" data-revelar>
              Las herramientas que ya están en uso figuran primero; el resto son prototipos o productos mínimos en prueba.
            </p>
            <Proyectos proyectos={proyectos} />
          </Capitulo>

          <Capitulo {...CAPITULOS[3]}>
            {perfil.bio[1] ? (
              <p className="capitulo__texto" data-revelar>
                {perfil.bio[1]}
              </p>
            ) : null}
            <Roles hitos={[...derecho, ...(abogacia ? [abogacia] : [])]} />
            <p className="aclaracion">{perfil.aclaracion}</p>
          </Capitulo>

          <Capitulo {...CAPITULOS[4]}>
            <Obras publicaciones={publicaciones} />
          </Capitulo>

          <Capitulo {...CAPITULOS[5]}>
            <div className="menciones">
              {menciones.map((m) => (
                <article key={m.slug} className="mencion" data-revelar>
                  <p className="meta">
                    <span>{m.institucion}</span>
                    {m.fecha ? <span>{fechaLarga(m.fecha)}</span> : null}
                    {m.referencia ? <span>{m.referencia}</span> : null}
                  </p>
                  <h3>{m.titulo}</h3>
                  <p>{m.descripcion}</p>
                  {m.url ? (
                    <p>
                      <a href={m.url} target="_blank" rel="noopener noreferrer" className="enlace">
                        Ver el documento <FlechaAfuera />
                      </a>
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
            {prensa.length ? (
              <>
                <p className="rotulo" style={{ marginTop: 48 }}>
                  En los medios
                </p>
                <div className="prensa">
                  {prensa.map((n) => (
                    <a key={n.slug} href={n.url} target="_blank" rel="noopener noreferrer">
                      <span className="prensa__fecha">{n.fecha ? fechaCorta(n.fecha) : 's. f.'}</span>
                      <span className="prensa__medio">{n.medio}</span>
                      <span>
                        <span className="subrayar">{n.titulo}</span>
                      </span>
                      <FlechaAfuera />
                    </a>
                  ))}
                </div>
              </>
            ) : null}
          </Capitulo>

          <Capitulo {...CAPITULOS[6]}>
            <Cronologia hitos={trayectoria} />
          </Capitulo>

          <Capitulo {...CAPITULOS[7]}>
            <div className="hoy">
              {actual ? (
                <div data-revelar>
                  <p className="rotulo">Gestión · {actual.cuando}</p>
                  <h3>{actual.titulo}</h3>
                  <p>{actual.texto}</p>
                </div>
              ) : null}
              {abogacia ? (
                <div data-revelar style={{ ['--i' as string]: 1 }}>
                  <p className="rotulo">Formación · {abogacia.cuando}</p>
                  <h3>{abogacia.titulo}</h3>
                  <p>{abogacia.texto}</p>
                </div>
              ) : null}
              {enMarcha.map((p, i) => (
                <div key={p.slug} data-revelar style={{ ['--i' as string]: i % 2 }}>
                  <p className="rotulo">
                    Tecnología · {p.estado}
                  </p>
                  <h3>{p.nombre}</h3>
                  <p>{p.resumen}</p>
                </div>
              ))}
              {ultimaObra ? (
                <div data-revelar>
                  <p className="rotulo">Investigación · {fechaLarga(ultimaObra.fecha)}</p>
                  <h3>{ultimaObra.titulo}</h3>
                  <p>Último trabajo de doctrina publicado en {ultimaObra.medio}.</p>
                </div>
              ) : null}
            </div>
            <div className="contacto">
              <a className="boton" href={`mailto:${perfil.enlaces.email}`}>
                <Correo /> Escribir un correo
              </a>
              <a className="boton boton--suave" href={perfil.enlaces.linkedin} target="_blank" rel="noopener noreferrer me">
                LinkedIn <FlechaAfuera />
              </a>
            </div>
          </Capitulo>
        </div>
      </div>
    </div>
  );
}
