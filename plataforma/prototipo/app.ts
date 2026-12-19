// Prototipo navegable de ezequielbrunner.com: una sola página con rutas por #ancla,
// el mismo escenario 3D y el mismo contenido real que la plataforma de producción.
import { gsap } from 'gsap';
import Lenis from 'lenis';
import { detectarCalidad } from '../src/experience/calidad';
import { activarCursor } from '../src/experience/cursor';
import { Escenario } from '../src/experience/escenario';
import { ejecutarIntro, introYaVista } from '../src/experience/intro';
import { monogramaSVG } from '../src/experience/monograma';
import { PieParticulas } from '../src/experience/pie';
import { citaAPA } from '../src/lib/citas';
import { figuraSVG } from '../src/lib/figuras';
import { claveFecha, escapar as e, fechaCorta, fechaLarga, haceCuanto, hoyLargo, NOMBRES_TIPO } from '../src/lib/formato';
import { portadaSVG } from '../src/lib/portadas';
import type { Fuente, Hito, HitoIA, Mencion, Noticia, NotaPrensa, Perfil, Proyecto, Publicacion } from '../src/lib/tipos';
import fuentesJson from '../content/fuentes.json';
import hitosIAJson from '../content/ia-hitos.json';
import laboratorioJson from '../content/laboratorio.json';
import mencionesJson from '../content/menciones.json';
import noticiasJson from '../content/noticias.json';
import perfilJson from '../content/perfil.json';
import prensaJson from '../content/prensa.json';
import publicacionesJson from '../content/publicaciones.json';
import trayectoriaJson from '../content/trayectoria.json';

const perfil = perfilJson as Perfil;
const porFecha = <T extends { fecha: string | null }>(a: T, b: T) => claveFecha(b.fecha).localeCompare(claveFecha(a.fecha));
const publicaciones = (publicacionesJson as Publicacion[]).slice().sort(porFecha);
const opiniones = publicaciones.filter((p) => p.tipo === 'opinion');
const academicas = publicaciones.filter((p) => p.tipo !== 'opinion');
const prensa = (prensaJson as NotaPrensa[]).slice().sort(porFecha);
const menciones = mencionesJson as Mencion[];
const trayectoria = (trayectoriaJson as Hito[]).slice().sort((a, b) => a.orden - b.orden);
const laboratorio = laboratorioJson as Proyecto[];
const hitosIA = hitosIAJson as HitoIA[];
const fuentes = fuentesJson as Fuente[];
const noticias = (noticiasJson as Noticia[]).filter((n) => n.estado === 'publicada').sort((a, b) => b.publicadaEn.localeCompare(a.publicadaEn));
const SITIO = 'https://ezequielbrunner.com';

// ------------------------------------------------------------------ íconos
const ic = {
  flecha: '<svg class="flecha" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4.5 11.5l7-7M5.5 4.5h6v6"/></svg>',
  derecha: '<svg class="flecha" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2.5 8h11M9 3.5L13.5 8 9 12.5"/></svg>',
  izquierda: '<svg class="flecha" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M13.5 8h-11M7 3.5L2.5 8 7 12.5"/></svg>',
  buscar: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="M13.5 13.5L18 18"/></svg>',
  info: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M10 9v5M10 6v.5"/></svg>',
  copiar: '<svg class="flecha" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1"/><path d="M10.5 3.5v-.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h.5"/></svg>',
};
const externo = 'target="_blank" rel="noopener noreferrer"';

// ------------------------------------------------------------------ estado global
const calidad = detectarCalidad();
const html = document.documentElement;
html.classList.add('js');
if (!calidad.webgl) html.classList.add('sin-webgl');
const lienzo = document.getElementById('lienzo') as HTMLCanvasElement;
const app = document.getElementById('app')!;
const cortina = document.querySelector<HTMLElement>('.cortina')!;
const avisoEl = document.querySelector<HTMLElement>('.aviso')!;
const progresoEl = document.querySelector<HTMLElement>('.progreso')!;
let escenario: Escenario | null = null;
try {
  if (calidad.webgl) escenario = new Escenario(lienzo, calidad);
} catch {
  html.classList.add('sin-webgl');
}
const lenis = calidad.tactil || calidad.reducido ? null : new Lenis({ lerp: 0.1, smoothWheel: true });
if (lenis) {
  const bucle = (t: number) => {
    lenis.raf(t);
    requestAnimationFrame(bucle);
  };
  requestAnimationFrame(bucle);
}
activarCursor();

let limpieza: (() => void)[] = [];
let pie: PieParticulas | null = null;
const alDesmontar = (fn: () => void) => limpieza.push(fn);

function aviso(texto: string) {
  avisoEl.textContent = texto;
  avisoEl.classList.add('ver');
  window.setTimeout(() => avisoEl.classList.remove('ver'), 2200);
}

async function copiar(texto: string, mensaje: string) {
  try {
    await navigator.clipboard.writeText(texto);
    aviso(mensaje);
  } catch {
    aviso('No se pudo copiar: seleccioná el texto y copialo');
  }
}

// ------------------------------------------------------------------ piezas comunes
function pieHTML(papel = false) {
  const enl = perfil.enlaces;
  return `<footer class="pie${papel ? ' pie-papel' : ''}">
  <div class="ancho">
    <canvas class="pie-lienzo" aria-hidden="true"></canvas>
    <p class="sr">Ezequiel Brunner</p>
    <div class="pie-filas">
      <nav aria-label="Pie">
        <a href="${enl.linkedin}" ${externo} data-magnetico>LinkedIn ${ic.flecha}</a>
        ${enl.instagram ? `<a href="${enl.instagram}" ${externo} data-magnetico>Instagram ${ic.flecha}</a>` : ''}
        <a href="mailto:${enl.email}" data-magnetico>${enl.email}</a>
        <a href="#ezequiel-brunner" data-ir="biblioteca">Publicaciones</a>
        <a href="#privacidad">Política de privacidad</a>
      </nav>
      <p>© ${new Date().getFullYear()} ${perfil.nombre} · ${perfil.ubicacion}</p>
    </div>
  </div>
</footer>`;
}

function metaPublicacion(p: Publicacion) {
  return [p.medio, p.fecha ? fechaCorta(p.fecha) : p.codigo ?? 'Sin fecha'].filter(Boolean).join(' · ');
}

// ------------------------------------------------------------------ vistas
type Vista = { html: string; modo: 'campo' | 'neuronal' | 'polvo' | 'oculto'; papel?: boolean; montar?: () => void; seccion?: string; nombre?: string };

function vistaInicio(): Vista {
  const ultimas = opiniones.slice(0, 5);
  const destacada = opiniones[0];
  const filas = [
    { id: 'actualidad', num: '01', nombre: 'Actualidad', desc: 'Noticias de Argentina y del mundo, derecho, economía y empresas, con análisis propio.' },
    { id: 'inteligencia-artificial', num: '02', nombre: 'Inteligencia artificial', desc: 'Novedades, un laboratorio de desarrollos propios y la historia de la IA.' },
    { id: 'ezequiel-brunner', num: '03', nombre: 'Ezequiel Brunner', desc: 'Trayectoria, doctrina y publicaciones, menciones académicas y prensa.' },
  ];
  return {
    modo: 'campo',
    html: `
<section class="portada" aria-labelledby="portada-titulo">
  <div class="portada-luz portada-capa" aria-hidden="true"></div>
  <div class="portada-haz portada-capa" aria-hidden="true"></div>
  <h1 class="portada-nombre" id="portada-titulo" aria-label="${perfil.nombre}">
    <span class="r1" data-letras>Ezequiel</span>
    <span class="r2" data-letras>Brunner</span>
  </h1>
  <div class="portada-retrato portada-capa" style="--mascara:url(img/retrato-recorte-697.webp)">
    <img src="img/retrato-recorte-697.webp" srcset="img/retrato-recorte-480.webp 480w, img/retrato-recorte-697.webp 697w" sizes="(max-width: 760px) 60vw, 40vw" alt="Retrato de Ezequiel Brunner" width="697" height="1046" fetchpriority="high">
    <span class="brillo" aria-hidden="true"></span>
  </div>
  <div class="portada-pie portada-capa">
    <p class="portada-frase">${e(perfil.frase)}</p>
    <p class="portada-areas">${perfil.areas.map((a) => `<b>${e(a)}</b>`).join(' · ')}</p>
    <div class="portada-lugar"><span class="lugar">${e(perfil.ubicacion)}</span><span class="coords">${e(perfil.coordenadas)}</span><a class="portada-bajar" href="#inicio" data-ir="indice"><i></i>Explorar</a></div>
  </div>
</section>

<section class="banda" id="indice" aria-label="Secciones">
  <div class="ancho">
    <p class="rotulo aparece" style="margin-bottom:28px">Tres universos</p>
    <div class="indice">
      ${filas.map((f) => `<a class="indice-fila" href="#${f.id}" data-vista-previa="${f.id}" data-cursor="Entrar">
        <span class="indice-num">${f.num}</span>
        <span class="indice-nombre">${f.nombre}</span>
        <span class="indice-desc">${f.desc}</span>
        <span class="indice-ir">${ic.flecha}</span>
      </a>`).join('')}
    </div>
  </div>
  <div class="indice-vista" aria-hidden="true"></div>
</section>

<section class="banda" aria-labelledby="mirada-titulo" style="padding-top:0">
  <div class="ancho mirada">
    <div class="aparece">
      <p class="rotulo" id="mirada-titulo">La mirada de Ezequiel</p>
      <blockquote class="mirada-cita" style="margin-top:22px">«${e(destacada.titulo)}»</blockquote>
      <div class="mirada-meta"><span>${e(destacada.subtipo ?? 'Opinión')} · ${e(destacada.medio)} · ${fechaLarga(destacada.fecha)}</span>
        <a class="boton" href="#nota-${destacada.slug}" data-magnetico>Leer ${ic.derecha}</a></div>
    </div>
    <ul class="mirada-lista aparece">
      ${ultimas.slice(1).map((o) => `<li><a href="#nota-${o.slug}"><span class="f">${o.fecha ? fechaCorta(o.fecha) : 'Sin fecha'} · ${e(o.medio)}</span><span class="t">${e(o.titulo)}</span>${ic.derecha}</a></li>`).join('')}
    </ul>
  </div>
</section>

<section class="banda" aria-labelledby="pubs-titulo" style="padding-top:0">
  <div class="ancho">
    <div class="cabecera-banda">
      <div><p class="rotulo"><span class="num">03</span>Doctrina y publicaciones</p><h2 class="titulo-seccion" id="pubs-titulo" style="margin-top:16px">Biblioteca</h2></div>
      <div class="controles"><button type="button" data-tira="-1" aria-label="Anterior">${ic.izquierda}</button><button type="button" data-tira="1" aria-label="Siguiente">${ic.derecha}</button></div>
    </div>
    <div class="tira" tabindex="0" aria-label="Publicaciones">
      ${academicas.map((p) => `<a class="lomo" href="#publicacion-${p.slug}" data-cursor="Ficha">
        <span class="tipo">${NOMBRES_TIPO[p.tipo]}${p.distincion ? ' · ' + e(p.distincion) : ''}</span>
        <span class="t">${e(p.titulo)}</span>
        <span class="m"><span>${e(p.medio)}</span><span>${p.fecha ? fechaCorta(p.fecha) : e(p.codigo ?? '')}</span></span>
      </a>`).join('')}
    </div>
  </div>
</section>
${pieHTML()}`,
    montar() {
      montarPortada();
      montarIndice();
      montarTira();
    },
  };
}

function tarjetaNota(n: { slug: string; titulo: string; resumen: string; meta: string; tema: string; opinion?: boolean }, grande = false) {
  const etiqueta = n.opinion ? `<span class="etiqueta">Opinión · Ezequiel Brunner</span>` : `<span class="etiqueta externa">${e(n.tema)}</span>`;
  if (grande)
    return `<a class="portada-nota" href="#nota-${n.slug}" data-flip="${n.slug}" data-cursor="Leer">
    <div class="img" data-portada>${portadaSVG(n.slug, n.opinion ? 'Opinión' : n.tema)}</div>
    <div>${etiqueta}<h2>${e(n.titulo)}</h2>${n.resumen ? `<p>${e(n.resumen)}</p>` : ''}<div class="meta">${n.meta}</div></div>
  </a>`;
  return `<a class="nota-tarjeta" href="#nota-${n.slug}" data-flip="${n.slug}" data-tema="${e(n.tema)}" data-texto="${e((n.titulo + ' ' + n.resumen).toLowerCase())}" data-cursor="Leer">
    <div class="img" data-portada>${portadaSVG(n.slug, n.opinion ? 'Opinión' : n.tema)}</div>
    ${etiqueta}<h3>${e(n.titulo)}</h3>${n.resumen ? `<p>${e(n.resumen)}</p>` : ''}<div class="meta">${n.meta}</div>
  </a>`;
}

function notaDeOpinion(o: Publicacion) {
  return {
    slug: o.slug,
    titulo: o.titulo,
    resumen: `${o.subtipo ?? 'Opinión'} publicada en ${o.medio}.`,
    meta: `<span class="fuente opinion">Ezequiel Brunner</span><span>${e(o.medio)}</span><span>${o.fecha ? fechaCorta(o.fecha) : 'Sin fecha'}</span><span>Lectura en el medio original</span>`,
    tema: o.etiquetas[0] ?? 'Opinión',
    opinion: true,
  };
}

function notaExterna(n: Noticia) {
  return {
    slug: n.slug,
    titulo: n.titulo,
    resumen: n.resumen,
    meta: `<span class="fuente">${e(n.fuente)}</span><span>${haceCuanto(n.publicadaEn)}</span><span>1 min</span>`,
    tema: n.categoria,
  };
}

function vistaActualidad(): Vista {
  const externas = noticias.filter((n) => n.seccion === 'actualidad').map(notaExterna);
  const propias = opiniones.map(notaDeOpinion);
  const principal = externas[0] ?? propias[0];
  const resto = externas.length ? externas.slice(1) : [];
  const categorias = ['Todo', 'Argentina', 'Internacional', 'Derecho y jurisprudencia', 'Reformas legislativas', 'Economía', 'Empresas', 'Gastronomía', 'Sociedad', 'Opinión'];
  const activas = fuentes.filter((f) => f.seccion === 'actualidad' && f.activa).map((f) => f.nombre);
  return {
    modo: 'oculto',
    papel: true,
    seccion: '01',
    nombre: 'Actualidad',
    html: `<div class="papel">
<header class="cabezal ancho">
  <div class="cabezal-fila"><span>${hoyLargo()}</span><span>Mar del Plata · Argentina</span><span>Sección 01</span></div>
  <h1 class="cabezal-nombre">Actualidad<em>.</em></h1>
  <p class="cabezal-bajada">Lo que pasa en Argentina y en el mundo, resumido con palabras propias y con enlace a cada fuente. Y, separado, el análisis de Ezequiel Brunner.</p>
</header>
<div class="ancho">
  <div class="herramientas">
    <div class="chips" role="group" aria-label="Temas">${categorias.map((c, i) => `<button type="button" class="chip" data-filtro="${e(c)}" aria-pressed="${i === 0}">${e(c)}</button>`).join('')}</div>
    <label class="buscador">${ic.buscar}<span class="sr">Buscar</span><input id="buscar-actualidad" type="search" placeholder="Buscar en Actualidad" autocomplete="off"></label>
  </div>
  ${tarjetaNota(principal, true)}
  ${resto.length
      ? `<div class="grilla-notas" id="grilla-actualidad">${resto.map((n) => tarjetaNota(n)).join('')}</div>`
      : `<div class="vacio" style="margin:32px 0">
        <strong>Las noticias externas se cargan solas.</strong>
        <span>El sistema revisa fuentes autorizadas, descarta duplicados, clasifica cada nota y escribe un resumen propio con enlace a la fuente. Acá se muestran después de la revisión editorial.</span>
        <span class="fuentes">Fuentes configuradas: ${activas.map(e).join(' · ')}</span>
      </div>`}
  <p class="aviso-editorial">${ic.info}<span>Las notas externas están resumidas con palabras propias y enlazan a su fuente original; no se copian artículos ni fotos de terceros. Las opiniones de Ezequiel Brunner están marcadas como tales y se publican en «La mirada de Ezequiel».</span></p>
</div>
</div>
<section class="mirada-bloque banda" aria-labelledby="titulo-mirada">
  <div class="ancho">
    <p class="rotulo"><span class="num">01</span>Opinión y análisis</p>
    <h2 class="titulo-mirada" id="titulo-mirada" style="margin:18px 0 40px">La mirada<br><em>de Ezequiel</em></h2>
    <ul class="mirada-lista">
      ${opiniones.map((o) => `<li><a href="#nota-${o.slug}"><span class="f">${o.fecha ? fechaCorta(o.fecha) : 'Sin fecha'} · ${e(o.medio)}</span><span class="t">${e(o.titulo)}</span>${ic.derecha}</a></li>`).join('')}
    </ul>
  </div>
</section>
${pieHTML()}`,
    montar() {
      montarFiltros('#grilla-actualidad', '.nota-tarjeta', 'buscar-actualidad');
    },
  };
}

function vistaNota(slug: string): Vista | null {
  const o = opiniones.find((x) => x.slug === slug);
  const n = noticias.find((x) => x.slug === slug);
  if (!o && !n) return null;
  const url = `${SITIO}/actualidad/${slug}`;
  const titulo = o ? o.titulo : n!.titulo;
  const compartir = `<div class="compartir">
    <a href="https://wa.me/?text=${encodeURIComponent(titulo + ' ' + url)}" ${externo}>WhatsApp</a>
    <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" ${externo}>LinkedIn</a>
    <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(titulo)}&url=${encodeURIComponent(url)}" ${externo}>X</a>
    <button type="button" data-copiar="${e(url)}">${ic.copiar} Copiar enlace</button></div>`;
  const relacionadas = opiniones.filter((x) => x.slug !== slug).slice(0, 3).map(notaDeOpinion);
  let cabeza: string, lado: string, texto: string;
  if (o) {
    cabeza = `<span class="etiqueta">La mirada de Ezequiel · ${e(o.subtipo ?? 'Opinión')}</span><h1>${e(o.titulo)}</h1><p class="bajada">${e(o.subtipo ?? 'Texto de opinión')} de Ezequiel Brunner publicado en ${e(o.medio)}.</p>`;
    lado = `<span><b>Autor</b><br>Ezequiel Brunner</span><span><b>Publicado en</b><br>${e(o.medio)}</span><span><b>Fecha</b><br>${o.fecha ? fechaLarga(o.fecha) : 'Sin fecha registrada'}</span><span><b>Tema</b><br>${e(o.etiquetas.join(', '))}</span>`;
    texto = `<p>Este texto se publicó originalmente en <strong>${e(o.medio)}</strong>. Por respeto a la publicación original, acá se presenta su ficha y el enlace al texto completo.</p>
      <a class="boton lleno ir-original" href="${o.url}" ${externo} data-magnetico>Leer el texto completo en ${e(o.medio)} ${ic.flecha}</a>`;
  } else {
    cabeza = `<span class="etiqueta externa">${e(n!.categoria)} · Resumen</span><h1>${e(n!.titulo)}</h1>`;
    lado = `<span><b>Fuente</b><br>${e(n!.fuente)}</span><span><b>Publicada</b><br>${new Date(n!.publicadaEn).toLocaleString('es-AR', { dateStyle: 'long', timeStyle: 'short' })}</span><span><b>Lectura</b><br>1 minuto</span>`;
    texto = `<p>${e(n!.resumen)}</p><p class="mono" style="font-size:13px;color:var(--tinta-2)">Resumen propio elaborado a partir de ${e(n!.fuente)}. No reemplaza a la nota original.</p>
      <a class="boton lleno ir-original" href="${n!.fuenteUrl}" ${externo}>Leer la nota en ${e(n!.fuente)} ${ic.flecha}</a>`;
  }
  return {
    modo: 'oculto',
    papel: true,
    html: `<div class="papel"><article class="articulo ancho">
  <div class="articulo-cabeza"><a class="rotulo" href="#actualidad">${ic.izquierda} Actualidad</a>${cabeza}</div>
  <div class="articulo-imagen" data-portada-destino>${portadaSVG(slug, o ? 'Opinión' : n!.categoria)}</div>
  <div class="articulo-cuerpo">
    <aside class="lado">${lado}${compartir}</aside>
    <div class="texto">${texto}</div>
  </div>
  <section style="border-top:1px solid var(--tinta);padding:32px 0 64px">
    <p class="rotulo" style="margin-bottom:8px">Relacionadas</p>
    <div class="grilla-notas">${relacionadas.map((r) => tarjetaNota(r)).join('')}</div>
  </section>
</article></div>
${pieHTML()}`,
    montar() {
      montarProgreso();
    },
  };
}

function vistaIA(): Vista {
  const temas = ['Todo', 'OpenAI', 'ChatGPT', 'Claude', 'Gemini', 'Meta AI', 'Robótica', 'Automatización', 'IA y Derecho', 'IA y Gastronomía', 'IA y RR. HH.', 'Herramientas', 'Investigación', 'Impacto social'];
  const notasIA = noticias.filter((n) => n.seccion === 'ia');
  const fuentesIA = fuentes.filter((f) => f.seccion === 'ia' && f.activa).map((f) => f.nombre);
  return {
    modo: 'neuronal',
    seccion: '02',
    nombre: 'Inteligencia artificial',
    html: `
<section class="ia-portada ancho" aria-labelledby="ia-titulo">
  <p class="rotulo"><span class="num">02</span>Sección</p>
  <h1 class="ia-titulo" id="ia-titulo" style="margin-top:18px">Inteligencia<br><span class="tenue">artificial</span></h1>
  <p class="ia-datos"><span class="vivo"><b data-dato="particulas">—</b> partículas</span><span><b data-dato="nodos">—</b> nodos</span><span><b data-dato="conexiones">—</b> conexiones</span><span>${calidad.tactil ? 'Arrastrá para girar la red' : 'Mové el cursor o arrastrá para girar la red'}</span></p>
</section>
<div class="ia-contenido">
<section class="banda" aria-labelledby="ia-noticias" style="padding-top:clamp(40px,6vw,80px)">
  <div class="ancho">
    <div class="cabecera-banda"><h2 class="titulo-seccion" id="ia-noticias">Novedades</h2><p class="rotulo">Fuentes oficiales · resumen propio</p></div>
    <div class="chips ia-temas" role="group" aria-label="Temas">${temas.map((t, i) => `<button type="button" class="chip" data-filtro="${e(t)}" aria-pressed="${i === 0}">${e(t)}</button>`).join('')}</div>
    ${notasIA.length
        ? `<div class="grilla-ia" id="grilla-ia">${notasIA.map((n) => `<a class="nota-ia" href="#nota-${n.slug}" data-tema="${e(n.temas.join('|'))}" data-texto="${e((n.titulo + ' ' + n.resumen).toLowerCase())}" data-cursor="Leer">
          <div class="img">${portadaSVG(n.slug, 'Inteligencia artificial')}</div>
          <div class="meta"><span class="fuente">${e(n.fuente)}</span><span>${haceCuanto(n.publicadaEn)}</span></div>
          <h3>${e(n.titulo)}</h3></a>`).join('')}</div>`
        : `<div class="vacio-oscuro"><strong>Las novedades de IA se cargan automáticamente.</strong><span>Cada nota nueva de las fuentes se resume con palabras propias, se clasifica por tema y pasa por revisión antes de publicarse.</span><span class="fuentes">Fuentes: ${fuentesIA.map(e).join(' · ')}</span></div>`}
  </div>
</section>

<section class="banda" aria-labelledby="lab-titulo" style="padding-top:0">
  <div class="ancho">
    <div class="cabecera-banda"><div><p class="rotulo">Proyectos, aplicaciones y experimentos propios</p><h2 class="titulo-seccion" id="lab-titulo" style="margin-top:16px">Laboratorio<br>digital</h2></div>
      <p style="max-width:30em;color:var(--plata)">Herramientas que diseñé y desarrollé para problemas reales de la operación, el derecho y la información. Algunas funcionan todos los días; otras son prototipos.</p></div>
    <div class="laboratorio">
      ${laboratorio.map((p) => `<a class="proyecto" href="#proyecto-${p.slug}" data-cursor="Abrir">
        <div class="cab"><span>${e(p.tipo)} · ${e(p.anio)}</span><span class="estado${/funcionamiento|Publicado/.test(p.estado) ? ' vivo' : ''}">${e(p.estado)}</span></div>
        <div class="fig">${figuraSVG(p.figura)}</div>
        <h3>${e(p.nombre)}</h3><p>${e(p.resumen)}</p>
        <span class="abrir">Ver proyecto ${ic.derecha}</span></a>`).join('')}
    </div>
  </div>
</section>

<section class="banda" aria-labelledby="historia-titulo" style="padding-top:0">
  <div class="ancho">
    <div class="cabecera-banda"><div><p class="rotulo">1950 — 2025</p><h2 class="titulo-seccion" id="historia-titulo" style="margin-top:16px">Línea de tiempo</h2></div>
      <div class="controles"><button type="button" data-linea="-1" aria-label="Anterior">${ic.izquierda}</button><button type="button" data-linea="1" aria-label="Siguiente">${ic.derecha}</button></div></div>
    <div class="linea-tiempo" tabindex="0" aria-label="Hitos de la inteligencia artificial">
      ${hitosIA.map((h) => `<article class="hito-ia"><p class="anio">${h.anio}</p><h3>${e(h.titulo)}</h3><p>${e(h.texto)}</p></article>`).join('')}
    </div>
    <div class="progreso-linea"><i></i></div>
  </div>
</section>
</div>
${pieHTML()}`,
    montar() {
      montarIA();
      montarFiltros('#grilla-ia', '.nota-ia', null);
    },
  };
}

function vistaProyecto(slug: string): Vista | null {
  const p = laboratorio.find((x) => x.slug === slug);
  if (!p) return null;
  const demo = p.demo === 'ranking'
    ? `<div class="demo" id="demo-ranking">
        <p class="rotulo">Demostración interactiva</p>
        <p style="margin:10px 0 16px;color:var(--plata)">Elegí el indicador y mirá cómo cambia el ranking y la propuesta de salones.</p>
        <div class="chips" role="group" aria-label="Indicador">
          <button type="button" class="chip" data-indicador="cubierto" aria-pressed="true">Facturación por cubierto</button>
          <button type="button" class="chip" data-indicador="ticket" aria-pressed="false">Ticket promedio</button>
          <button type="button" class="chip" data-indicador="clave" aria-pressed="false">Productos clave</button>
        </div>
        <div class="demo-tabla" style="margin-top:16px"></div>
        <div class="demo-salones"></div>
        <p class="nota-pequena">Datos de ejemplo, inventados para la demostración. El sistema real usa las ventas del sistema de gestión.</p>
      </div>`
    : '';
  return {
    modo: 'neuronal',
    html: `<article class="ficha-proyecto ancho">
  <a class="rotulo" href="#inteligencia-artificial">${ic.izquierda} Laboratorio digital</a>
  <h1>${e(p.nombre)}</h1>
  <p class="ia-datos"><span><b>${e(p.tipo)}</b></span><span>${e(p.anio)}</span><span class="estado${/funcionamiento|Publicado/.test(p.estado) ? ' vivo' : ''}">${e(p.estado)}</span></p>
  <div class="ficha-grilla">
    <div><div class="fig-grande">${figuraSVG(p.figura)}</div></div>
    <div>
      <p class="resumen-pub">${e(p.resumen)}</p>
      <p style="margin-top:18px;color:var(--plata)">${e(p.detalle)}</p>
      <ul class="lista-funciones" style="margin-top:28px">${p.funciones.map((f) => `<li>${e(f)}</li>`).join('')}</ul>
      <p class="nota-pequena" style="margin-top:22px">Tecnología: ${p.tecnologia.map(e).join(' · ')}</p>
      ${demo}
    </div>
  </div>
</article>
<div style="height:clamp(64px,8vw,120px)"></div>
${pieHTML()}`,
    montar() {
      if (p.demo === 'ranking') montarDemoRanking();
    },
  };
}

function vistaEzequiel(): Vista {
  const filtros = [['todo', 'Todo'], ['doctrina', 'Doctrina'], ['investigacion', 'Investigación'], ['ponencia', 'Ponencias'], ['opinion', 'Opinión']];
  const secciones = [['sobre-mi', 'Sobre mí'], ['trayectoria', 'Trayectoria'], ['biblioteca', 'Doctrina y publicaciones'], ['menciones', 'Menciones académicas'], ['prensa', 'Prensa y medios']];
  const fotos: Record<string, string> = { equipo: 'Equipo de Puerto de Palos en Bendu Arena.', operacion: 'Coordinación del equipo durante un evento.' };
  return {
    modo: 'polvo',
    seccion: '03',
    nombre: 'Ezequiel Brunner',
    html: `
<section class="perfil-portada ancho" aria-labelledby="perfil-nombre">
  <div>
    <p class="rotulo"><span class="num">03</span>Sección</p>
    <h1 class="perfil-nombre" id="perfil-nombre" style="margin-top:18px">Ezequiel<br><em>Brunner</em></h1>
    <div class="perfil-rol"><b>${e(perfil.rol)}</b><span>${e(perfil.estudios)}</span><span>${e(perfil.ubicacion)}</span></div>
    <p class="perfil-completo">Nombre completo: ${e(perfil.nombreCompleto)}</p>
  </div>
  <figure class="perfil-foto"><img src="img/retrato-bn-697.webp" srcset="img/retrato-bn-480.webp 480w, img/retrato-bn-697.webp 697w" sizes="(max-width: 760px) 100vw, 40vw" width="697" height="1046" alt="Retrato en blanco y negro de Ezequiel Brunner"></figure>
</section>
<nav class="subnav ancho" aria-label="En esta sección">${secciones.map(([id, n]) => `<a href="#ezequiel-brunner" data-ir="${id}">${n}</a>`).join('')}</nav>

<section class="banda" id="sobre-mi" aria-labelledby="t-sobre">
  <div class="ancho bio">
    <div><p class="rotulo">A</p><h2 class="titulo-seccion" id="t-sobre" style="margin-top:14px">Sobre mí</h2></div>
    <div class="bio-texto">
      ${perfil.bio.map((p) => `<p>${e(p)}</p>`).join('')}
      <dl class="bio-datos">${perfil.datos.map((d) => `<div><dt>${e(d.k)}</dt><dd>${e(d.v)}</dd></div>`).join('')}</dl>
      <p class="aclaracion">${e(perfil.aclaracion)}</p>
    </div>
  </div>
</section>

<section class="banda" id="trayectoria" aria-labelledby="t-tray" style="padding-top:0">
  <div class="ancho">
    <p class="rotulo">B</p><h2 class="titulo-seccion" id="t-tray" style="margin:14px 0 40px">Trayectoria</h2>
    <ol class="trayectoria">
      ${trayectoria.map((h) => `<li class="hito"><p class="cuando">${e(h.cuando)}</p><div class="cuerpo"><p class="ambito">${e(h.ambito)}</p><h3>${e(h.titulo)}</h3><p>${e(h.texto)}</p>${h.foto ? `<figure><img src="img/${h.foto}-bn-640.webp" srcset="img/${h.foto}-bn-640.webp 640w, img/${h.foto}-bn-1080.webp 1080w" sizes="(max-width: 760px) 90vw, 520px" alt="${e(fotos[h.foto] ?? '')}" loading="lazy"></figure>` : ''}</div></li>`).join('')}
    </ol>
  </div>
</section>

<section class="banda" id="biblioteca" aria-labelledby="t-bib" style="padding-top:0">
  <div class="ancho">
    <div class="cabecera-banda"><div><p class="rotulo">C</p><h2 class="titulo-seccion" id="t-bib" style="margin-top:14px">Doctrina y<br>publicaciones</h2></div>
      <p style="max-width:28em;color:var(--plata)">${academicas.length} trabajos académicos y ${opiniones.length} textos de opinión, con su fuente original, ficha y cita para copiar.</p></div>
    <div class="biblioteca-herr">
      <div class="chips" role="group" aria-label="Tipo">${filtros.map(([id, n], i) => `<button type="button" class="chip" data-filtro="${id}" aria-pressed="${i === 0}">${n}</button>`).join('')}</div>
      <label class="buscador">${ic.buscar}<span class="sr">Buscar</span><input id="buscar-biblioteca" type="search" placeholder="Buscar por título, medio o tema" autocomplete="off"></label>
    </div>
    <div class="estante" id="estante">
      ${publicaciones.map((p) => `<article class="ficha-pub" data-tema="${p.tipo}" data-texto="${e((p.titulo + ' ' + p.medio + ' ' + p.etiquetas.join(' ')).toLowerCase())}">
        <p class="tipo">${NOMBRES_TIPO[p.tipo]}<span>${e(p.subtipo ?? p.etiquetas[0] ?? '')}</span></p>
        <div><h3><a href="#publicacion-${p.slug}">${e(p.titulo)}</a></h3><p class="det">${e(metaPublicacion(p))}${p.codigo ? ' · ' + e(p.codigo) : ''}${p.distincion ? ' · ' + e(p.distincion) : ''}</p></div>
        <div class="acciones"><a class="mini" href="#publicacion-${p.slug}">Ficha</a><a class="mini" href="${p.url}" ${externo}>${p.enlace ? 'Reseña' : 'Original'} ${ic.flecha}</a><button type="button" class="mini" data-cita="${p.slug}">${ic.copiar} Cita</button></div>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="banda" id="menciones" aria-labelledby="t-men" style="padding-top:0">
  <div class="ancho">
    <p class="rotulo">D</p><h2 class="titulo-seccion" id="t-men" style="margin:14px 0 36px">Menciones<br>académicas</h2>
    <div class="menciones">${menciones.map((m) => `<article class="mencion"><p class="inst">${e(m.institucion)} · ${fechaLarga(m.fecha)}</p><h3>${e(m.titulo)}</h3><p>${e(m.descripcion)}</p><a class="boton" href="${m.url}" ${externo}>Ver el documento${m.referencia ? ' · ' + e(m.referencia) : ''} ${ic.flecha}</a></article>`).join('')}</div>
  </div>
</section>

<section class="banda" id="prensa" aria-labelledby="t-pre" style="padding-top:0">
  <div class="ancho">
    <div class="cabecera-banda"><div><p class="rotulo">E</p><h2 class="titulo-seccion" id="t-pre" style="margin-top:14px">Prensa<br>y medios</h2></div>
      <div class="controles"><button type="button" data-prensa="-1" aria-label="Anterior">${ic.izquierda}</button><button type="button" data-prensa="1" aria-label="Siguiente">${ic.derecha}</button></div></div>
    <div class="prensa" tabindex="0" aria-label="Notas de prensa">
      ${prensa.map((n) => `<a class="recorte" href="${n.url}" ${externo} data-cursor="Leer"><span class="cabecera">${e(n.medio)}</span><span class="fecha">${n.fecha ? fechaLarga(n.fecha) : 'Sin fecha registrada'} · ${e(n.tema)}</span><h3>${e(n.titulo)}</h3><span class="leer">Leer en ${e(n.medio)} ↗</span></a>`).join('')}
    </div>
    <div class="fotos">
      <figure><img src="img/equipo-bn-1080.webp" srcset="img/equipo-bn-640.webp 640w, img/equipo-bn-1080.webp 1080w" sizes="(max-width: 760px) 90vw, 55vw" alt="${e(fotos.equipo)}" loading="lazy"><figcaption>${e(fotos.equipo)}</figcaption></figure>
      <figure><img src="img/operacion-bn-1080.webp" srcset="img/operacion-bn-640.webp 640w, img/operacion-bn-1080.webp 1080w" sizes="(max-width: 760px) 90vw, 40vw" alt="${e(fotos.operacion)}" loading="lazy"><figcaption>${e(fotos.operacion)}</figcaption></figure>
    </div>
  </div>
</section>
${pieHTML()}`,
    montar() {
      montarSubnav();
      montarTrayectoria();
      montarFiltros('#estante', '.ficha-pub', 'buscar-biblioteca');
      montarTiraGenerica('.prensa', '[data-prensa]');
    },
  };
}

function vistaPublicacion(slug: string): Vista | null {
  const p = publicaciones.find((x) => x.slug === slug);
  if (!p) return null;
  const datos: [string, string][] = [
    ['Tipo', NOMBRES_TIPO[p.tipo] + (p.subtipo ? ` · ${p.subtipo}` : '')],
    ['Publicado en', p.medio],
    ['Fecha', p.fecha ? fechaLarga(p.fecha) : 'Sin fecha registrada'],
    ...(p.codigo ? ([['Código', p.codigo]] as [string, string][]) : []),
    ['Tema', p.etiquetas.join(', ')],
    ['Idioma', p.idioma === 'en' ? 'Inglés' : 'Castellano'],
    ...(p.distincion ? ([['Distinción', p.distincion]] as [string, string][]) : []),
  ];
  const relacionadas = publicaciones.filter((x) => x.slug !== slug && x.etiquetas.some((t) => p.etiquetas.includes(t))).slice(0, 3);
  return {
    modo: 'polvo',
    html: `<article class="ficha ancho">
  <a class="rotulo" href="#ezequiel-brunner" data-ir="biblioteca">${ic.izquierda} Doctrina y publicaciones</a>
  <h1>${e(p.titulo)}</h1>
  <div class="ficha-cuerpo">
    <div>
      ${p.resumen ? `<p class="resumen-pub">${e(p.resumen)}</p>` : `<p class="resumen-pub" style="color:var(--plata)">El texto completo está en ${e(p.medio)}.</p>`}
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:26px">
        <a class="boton lleno" href="${p.url}" ${externo} data-magnetico>${p.enlace ? e(p.enlace) : `Leer en ${e(p.medio)}`} ${ic.flecha}</a>
        ${p.pdf ? `<a class="boton" href="${p.pdf}" download>Descargar PDF</a>` : ''}
      </div>
      <div class="cita"><p class="rotulo" style="margin-bottom:10px">Cómo citar · APA 7.ª ed.</p><p id="cita-texto">${citaAPA(p, true)}</p>
        <div class="acciones"><button type="button" class="mini" data-cita="${p.slug}">${ic.copiar} Copiar cita</button></div></div>
    </div>
    <dl class="ficha-datos">${datos.map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>
  </div>
  ${relacionadas.length ? `<section style="margin-top:64px"><p class="rotulo" style="margin-bottom:8px">Relacionadas</p><div class="estante">${relacionadas.map((r) => `<article class="ficha-pub"><p class="tipo">${NOMBRES_TIPO[r.tipo]}</p><div><h3><a href="#publicacion-${r.slug}">${e(r.titulo)}</a></h3><p class="det">${e(metaPublicacion(r))}</p></div><div class="acciones"><a class="mini" href="#publicacion-${r.slug}">Ficha</a></div></article>`).join('')}</div></section>` : ''}
</article>
<div style="height:clamp(64px,8vw,120px)"></div>
${pieHTML()}`,
  };
}

function vistaPrivacidad(): Vista {
  return {
    modo: 'polvo',
    html: `<article class="privacidad ancho">
  <p class="rotulo">Legal</p><h1 style="margin-top:16px">Política de privacidad</h1>
  <h2>Qué datos se recogen</h2><p>Para saber qué se lee, el sitio cuenta visitas por página: la dirección visitada, el sitio de procedencia, el país aproximado y el tipo de dispositivo. No se usan cookies de seguimiento ni se guarda la dirección IP.</p>
  <h2>Para qué se usan</h2><p>Solo para estadísticas internas del sitio. No se venden ni se ceden a terceros.</p>
  <h2>Enlaces externos</h2><p>Las notas enlazan a sus fuentes originales; cada sitio tiene su propia política.</p>
  <h2>Contacto</h2><p>Por cualquier consulta sobre tus datos: ${e(perfil.enlaces.email)}.</p>
</article>
<div style="height:clamp(64px,8vw,120px)"></div>
${pieHTML()}`,
  };
}

// ------------------------------------------------------------------ comportamiento por vista
function partirLetras(el: HTMLElement) {
  const t = el.textContent ?? '';
  el.innerHTML = [...t].map((c) => `<span class="letra">${c}</span>`).join('');
}

let portadaMostrada = false;
function montarPortada() {
  const filas = [...document.querySelectorAll<HTMLElement>('.portada-nombre [data-letras]')];
  const retrato = document.querySelector<HTMLElement>('.portada-retrato');
  const mostrar = (conIntro: boolean) => {
    html.classList.remove('intro');
    if (calidad.reducido) return;
    filas.forEach(partirLetras);
    if (conIntro) {
      gsap.from('.portada-nombre .letra', { opacity: 0, duration: 0.9, stagger: 0.025, ease: 'power2.out' });
    } else {
      gsap.from('.portada-nombre .letra', { yPercent: 105, opacity: 0, duration: 1.2, stagger: 0.035, ease: 'expo.out' });
    }
    gsap.from('.portada-retrato', { y: 60, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.15 });
    gsap.from('.portada-pie > *', { y: 24, opacity: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', delay: 0.35 });
  };
  const quiereIntro = !!escenario && !calidad.reducido && !introYaVista() && !portadaMostrada;
  portadaMostrada = true;
  if (quiereIntro) {
    html.classList.add('intro');
    const omitir = document.querySelector<HTMLButtonElement>('.omitir');
    ejecutarIntro({ escenario: escenario!, letras: () => filas, mostrar: () => mostrar(true), omitir });
  } else {
    escenario?.setModo('campo');
    escenario?.irA(escenario.campo(), 1.6, { escalonado: 0.8, vuelo: 2.5 });
    mostrar(false);
  }
  // luz y paralaje con el puntero (solo con mouse)
  if (retrato && !calidad.tactil && !calidad.reducido) {
    const mover = (ev: PointerEvent) => {
      const nx = ev.clientX / innerWidth - 0.5, ny = ev.clientY / innerHeight - 0.5;
      retrato.style.setProperty('--px', `${(-nx * 18).toFixed(1)}px`);
      retrato.style.setProperty('--py', `${(-ny * 10).toFixed(1)}px`);
      const r = retrato.getBoundingClientRect();
      retrato.style.setProperty('--lx', `${(((ev.clientX - r.left) / r.width) * 100).toFixed(0)}%`);
      retrato.style.setProperty('--ly', `${(((ev.clientY - r.top) / r.height) * 100).toFixed(0)}%`);
    };
    addEventListener('pointermove', mover, { passive: true });
    alDesmontar(() => removeEventListener('pointermove', mover));
  }
}

function montarIndice() {
  const vista = document.querySelector<HTMLElement>('.indice-vista');
  if (!vista || calidad.tactil) return;
  const previas: Record<string, string> = {
    actualidad: portadaSVG('actualidad-indice', 'Argentina'),
    'inteligencia-artificial': portadaSVG('ia-indice', 'Inteligencia artificial'),
    'ezequiel-brunner': `<img src="img/retrato-bn-480.webp" alt="">`,
  };
  document.querySelectorAll<HTMLElement>('[data-vista-previa]').forEach((fila) => {
    fila.addEventListener('pointerenter', () => {
      vista.innerHTML = previas[fila.dataset.vistaPrevia!] ?? '';
      vista.classList.add('ver');
    });
    fila.addEventListener('pointerleave', () => vista.classList.remove('ver'));
  });
  const mover = (ev: PointerEvent) => (vista.style.left = `${ev.clientX}px`, vista.style.top = `${ev.clientY}px`);
  addEventListener('pointermove', mover, { passive: true });
  alDesmontar(() => removeEventListener('pointermove', mover));
}

function montarTiraGenerica(selector: string, botones: string) {
  const tira = document.querySelector<HTMLElement>(selector);
  if (!tira) return;
  document.querySelectorAll<HTMLButtonElement>(botones).forEach((b) => {
    b.addEventListener('click', () => {
      const dir = Number(b.dataset.tira ?? b.dataset.prensa ?? b.dataset.linea ?? 1);
      tira.scrollBy({ left: dir * tira.clientWidth * 0.8, behavior: calidad.reducido ? 'auto' : 'smooth' });
    });
  });
  tira.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
      ev.preventDefault();
      tira.scrollBy({ left: (ev.key === 'ArrowRight' ? 1 : -1) * tira.clientWidth * 0.8, behavior: 'smooth' });
    }
  });
}
const montarTira = () => montarTiraGenerica('.tira', '[data-tira]');

function montarFiltros(contenedor: string, item: string, buscadorId: string | null) {
  const caja = document.querySelector<HTMLElement>(contenedor);
  const chips = [...document.querySelectorAll<HTMLButtonElement>('.chip[data-filtro]')];
  const buscador = buscadorId ? (document.getElementById(buscadorId) as HTMLInputElement | null) : null;
  let filtro = chips[0]?.dataset.filtro ?? 'Todo';
  const aplicar = () => {
    const q = (buscador?.value ?? '').trim().toLowerCase();
    const items = caja ? [...caja.querySelectorAll<HTMLElement>(item)] : [];
    items.forEach((el) => {
      const tema = el.dataset.tema ?? '';
      const okTema = /^(todo|Todo)$/.test(filtro) || tema.split('|').includes(filtro);
      const okTexto = !q || (el.dataset.texto ?? '').includes(q);
      el.hidden = !(okTema && okTexto);
    });
  };
  chips.forEach((c) => c.addEventListener('click', () => {
    filtro = c.dataset.filtro!;
    chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
    aplicar();
  }));
  buscador?.addEventListener('input', aplicar);
}

function montarProgreso() {
  const alDesplazar = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progresoEl.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  addEventListener('scroll', alDesplazar, { passive: true });
  alDesplazar();
  alDesmontar(() => {
    removeEventListener('scroll', alDesplazar);
    progresoEl.style.transform = 'scaleX(0)';
  });
}

function montarIA() {
  if (escenario) {
    const red = escenario.resumen;
    escenario.neuronal();
    const r = escenario.resumen;
    const fmt = (n: number) => n.toLocaleString('es-AR');
    document.querySelector('[data-dato="particulas"]')!.textContent = fmt(r.particulas);
    document.querySelector('[data-dato="nodos"]')!.textContent = fmt(r.nodos);
    document.querySelector('[data-dato="conexiones"]')!.textContent = fmt(r.conexiones);
    void red;
    const alDesplazar = () => {
      const p = scrollY / innerHeight;
      escenario!.setExpansion(Math.min(1.2, p * 0.9));
      escenario!.setOpacidad(p > 0.85 ? 0.35 : 1);
    };
    addEventListener('scroll', alDesplazar, { passive: true });
    alDesmontar(() => {
      removeEventListener('scroll', alDesplazar);
      escenario!.setExpansion(0);
    });
  } else {
    document.querySelectorAll('[data-dato]').forEach((d) => (d.textContent = '—'));
  }
  // línea de tiempo: botones, flechas y avance
  const linea = document.querySelector<HTMLElement>('.linea-tiempo')!;
  montarTiraGenerica('.linea-tiempo', '[data-linea]');
  const barra = document.querySelector<HTMLElement>('.progreso-linea i')!;
  const hitos = [...linea.querySelectorAll<HTMLElement>('.hito-ia')];
  const actualizar = () => {
    const max = linea.scrollWidth - linea.clientWidth;
    barra.style.width = `${max > 0 ? (linea.scrollLeft / max) * 100 : 100}%`;
    const centro = linea.getBoundingClientRect().left + 80;
    hitos.forEach((h) => h.classList.toggle('activo', Math.abs(h.getBoundingClientRect().left - centro) < 160));
  };
  linea.addEventListener('scroll', actualizar, { passive: true });
  actualizar();
}

function montarDemoRanking() {
  const caja = document.getElementById('demo-ranking')!;
  const tabla = caja.querySelector<HTMLElement>('.demo-tabla')!;
  const salones = caja.querySelector<HTMLElement>('.demo-salones')!;
  // datos de ejemplo (inventados, marcados como tales en la página)
  const equipo = [
    { n: 'Camarero A', cubierto: 9800, ticket: 24100, clave: 31 },
    { n: 'Camarero B', cubierto: 11200, ticket: 21900, clave: 18 },
    { n: 'Camarero C', cubierto: 8700, ticket: 26300, clave: 25 },
    { n: 'Camarero D', cubierto: 10400, ticket: 19800, clave: 34 },
    { n: 'Camarero E', cubierto: 7900, ticket: 22800, clave: 12 },
    { n: 'Camarero F', cubierto: 9300, ticket: 20500, clave: 27 },
  ];
  const fmt = (k: string, v: number) => (k === 'clave' ? `${v} u.` : `$${v.toLocaleString('es-AR')}`);
  const pintar = (k: 'cubierto' | 'ticket' | 'clave') => {
    const orden = [...equipo].sort((a, b) => b[k] - a[k]);
    const max = orden[0][k];
    tabla.innerHTML = orden.map((p, i) => `<div class="demo-fila"><span class="mono">${i + 1}</span><span>${p.n}</span><span><span class="barra" style="display:block;width:${((p[k] / max) * 100).toFixed(0)}%"></span></span><span class="valor">${fmt(k, p[k])}</span></div>`).join('');
    salones.innerHTML = `<div><b>Salón principal</b>${orden.filter((_, i) => i % 2 === 0).map((p) => p.n).join(', ')}</div><div><b>Salón terraza</b>${orden.filter((_, i) => i % 2 === 1).map((p) => p.n).join(', ')}</div>`;
  };
  caja.querySelectorAll<HTMLButtonElement>('[data-indicador]').forEach((b) => b.addEventListener('click', () => {
    caja.querySelectorAll('[data-indicador]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    pintar(b.dataset.indicador as 'cubierto' | 'ticket' | 'clave');
  }));
  pintar('cubierto');
}

function montarSubnav() {
  const enlaces = [...document.querySelectorAll<HTMLAnchorElement>('.subnav a')];
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (en.isIntersecting) enlaces.forEach((a) => a.classList.toggle('activo', a.dataset.ir === en.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  enlaces.forEach((a) => {
    const s = document.getElementById(a.dataset.ir!);
    if (s) io.observe(s);
  });
  alDesmontar(() => io.disconnect());
}

function montarTrayectoria() {
  if (calidad.reducido) return;
  const hitos = [...document.querySelectorAll<HTMLElement>('.hito')];
  const alDesplazar = () => {
    const centro = innerHeight * 0.5;
    hitos.forEach((h) => {
      const r = h.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - centro) / innerHeight;
      h.classList.toggle('lejos', d > 0.42);
    });
  };
  addEventListener('scroll', alDesplazar, { passive: true });
  alDesplazar();
  alDesmontar(() => removeEventListener('scroll', alDesplazar));
}

function montarApariciones() {
  if (calidad.reducido || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.aparece').forEach((el) => el.classList.add('visto'));
    return;
  }
  const io = new IntersectionObserver((entradas) => entradas.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add('visto');
      io.unobserve(en.target);
    }
  }), { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.aparece').forEach((el) => io.observe(el));
  alDesmontar(() => io.disconnect());
}

// acciones delegadas: copiar cita, copiar enlace, ir a una parte de la página
document.addEventListener('click', (ev) => {
  const t = ev.target as HTMLElement;
  const cita = t.closest<HTMLElement>('[data-cita]');
  if (cita) {
    const p = publicaciones.find((x) => x.slug === cita.dataset.cita);
    if (p) copiar(citaAPA(p), 'Cita copiada');
    return;
  }
  const enlace = t.closest<HTMLElement>('[data-copiar]');
  if (enlace) {
    copiar(enlace.dataset.copiar!, 'Enlace copiado');
    return;
  }
  const ir = t.closest<HTMLAnchorElement>('[data-ir]');
  if (ir) {
    const destino = ir.dataset.ir!;
    const objetivo = () => document.getElementById(destino);
    const vistaDestino = (ir.getAttribute('href') ?? '').slice(1);
    if (objetivo() && (vistaDestino === rutaActual || vistaDestino === '' || (rutaActual === '' && vistaDestino === 'inicio'))) {
      ev.preventDefault();
      desplazarA(objetivo()!);
    } else {
      pendiente = destino;
    }
  }
});

function desplazarA(el: HTMLElement) {
  if (lenis) lenis.scrollTo(el, { offset: -90 });
  else el.scrollIntoView({ behavior: calidad.reducido ? 'auto' : 'smooth', block: 'start' });
}

// ------------------------------------------------------------------ navegación
let rutaActual = '';
let pendiente: string | null = null;
let primera = true;
let flip: { rect: DOMRect; html: string } | null = null;

document.addEventListener('click', (ev) => {
  const a = (ev.target as HTMLElement).closest<HTMLElement>('[data-flip]');
  const portada = a?.querySelector<HTMLElement>('[data-portada]');
  if (portada) flip = { rect: portada.getBoundingClientRect(), html: portada.innerHTML };
});

function resolver(ruta: string): Vista {
  if (ruta === '' || ruta === 'inicio') return vistaInicio();
  if (ruta === 'actualidad') return vistaActualidad();
  if (ruta === 'inteligencia-artificial') return vistaIA();
  if (ruta === 'ezequiel-brunner') return vistaEzequiel();
  if (ruta === 'privacidad') return vistaPrivacidad();
  if (ruta.startsWith('nota-')) return vistaNota(ruta.slice(5)) ?? vistaActualidad();
  if (ruta.startsWith('publicacion-')) return vistaPublicacion(ruta.slice(12)) ?? vistaEzequiel();
  if (ruta.startsWith('proyecto-')) return vistaProyecto(ruta.slice(9)) ?? vistaIA();
  return vistaInicio();
}

function marcarMenu(ruta: string) {
  const seccion = ruta.startsWith('nota') ? 'actualidad' : ruta.startsWith('proyecto') ? 'inteligencia-artificial' : ruta.startsWith('publicacion') ? 'ezequiel-brunner' : ruta;
  document.querySelectorAll<HTMLAnchorElement>('.menu a[href^="#"], .hoja a[href^="#"]').forEach((a) => {
    if (a.getAttribute('href') === `#${seccion}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

async function navegar() {
  const ruta = decodeURIComponent(location.hash.slice(1));
  if (!primera && ruta === rutaActual && !pendiente) return;
  const vista = resolver(ruta);
  const conCortina = !primera && !calidad.reducido && !!vista.nombre;
  if (conCortina) {
    cortina.querySelector('.cortina-num')!.textContent = vista.seccion ?? '';
    cortina.querySelector('.cortina-nombre')!.textContent = vista.nombre ?? '';
    cortina.getAnimations().forEach((a) => a.cancel());
    await cortina.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 560, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' }).finished;
  }
  limpieza.forEach((fn) => fn());
  limpieza = [];
  pie?.destruir();
  rutaActual = ruta;
  app.innerHTML = vista.html;
  html.classList.toggle('en-papel', !!vista.papel);
  marcarMenu(ruta);
  document.querySelector('.hoja')?.classList.remove('abierta');
  if (pendiente) {
    const destino = document.getElementById(pendiente);
    pendiente = null;
    if (destino) requestAnimationFrame(() => desplazarA(destino));
  } else if (lenis) lenis.scrollTo(0, { immediate: true });
  else scrollTo(0, 0);

  if (escenario) {
    const anterior = escenario.modo;
    if (vista.modo === 'oculto') escenario.setModo('oculto');
    else if (ruta === '' || ruta === 'inicio') {
      /* la portada decide (intro o campo) */
    } else if (vista.modo === 'neuronal') {
      escenario.setModo('neuronal');
      if (anterior !== 'neuronal') escenario.irA(escenario.neuronal(), primera ? 0.01 : 1.8, { escalonado: 0.7, vuelo: 2.6 });
    } else {
      escenario.setModo(vista.modo);
      if (anterior === 'neuronal' || anterior === 'oculto' || primera) escenario.irA(escenario.campo(), primera ? 0.01 : 1.6, { escalonado: 0.8, vuelo: 2 });
    }
  }
  vista.montar?.();
  montarApariciones();
  const lienzoPie = document.querySelector<HTMLCanvasElement>('.pie-lienzo');
  pie = lienzoPie ? new PieParticulas(lienzoPie, calidad) : null;

  // la imagen de la nota se expande desde su tarjeta
  const destinoFlip = document.querySelector<HTMLElement>('[data-portada-destino]');
  if (flip && destinoFlip && !calidad.reducido) {
    const final = destinoFlip.getBoundingClientRect();
    const capa = document.createElement('div');
    capa.className = 'flip';
    capa.innerHTML = flip.html;
    Object.assign(capa.style, { left: `${flip.rect.left}px`, top: `${flip.rect.top}px`, width: `${flip.rect.width}px`, height: `${flip.rect.height}px` });
    document.body.appendChild(capa);
    destinoFlip.style.visibility = 'hidden';
    gsap.to(capa, { left: final.left, top: final.top, width: final.width, height: final.height, duration: 0.9, ease: 'expo.inOut', onComplete: () => { destinoFlip.style.visibility = ''; capa.remove(); } });
  }
  flip = null;

  if (conCortina) {
    await cortina.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: 620, delay: 60, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' }).finished;
    cortina.getAnimations().forEach((a) => a.cancel());
  }
  primera = false;
  const titulo = document.querySelector('h1')?.textContent?.trim();
  document.title = ruta === '' || ruta === 'inicio' ? 'Ezequiel Brunner' : `${titulo ?? 'Ezequiel Brunner'} · Ezequiel Brunner`;
}

// menú del celular
const hoja = document.querySelector<HTMLElement>('.hoja')!;
document.querySelector('.menu-boton')?.addEventListener('click', () => {
  const abierta = hoja.classList.toggle('abierta');
  document.querySelector('.menu-boton')!.setAttribute('aria-expanded', String(abierta));
  if (abierta) hoja.querySelector<HTMLElement>('a')?.focus();
});
hoja.addEventListener('keydown', (ev) => ev.key === 'Escape' && hoja.classList.remove('abierta'));

document.querySelector('.menu .marca')!.innerHTML = monogramaSVG('eb', 6.5);
document.querySelector('.hoja-marca')!.innerHTML = monogramaSVG('eb', 6.5);
addEventListener('hashchange', navegar);
navegar();
