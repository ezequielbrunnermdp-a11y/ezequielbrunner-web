// Portadas generativas: cada nota recibe una imagen abstracta propia, calculada a partir de su
// título y su tema. No se usan fotos de terceros sin permiso (las fotos de las fuentes no se copian).

function hash(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Motivo = 'columnas' | 'grafico' | 'globo' | 'red' | 'plato' | 'multitud' | 'grilla' | 'firma';

const MOTIVO_POR_TEMA: Record<string, Motivo> = {
  'Derecho y jurisprudencia': 'columnas',
  'Reformas legislativas': 'columnas',
  'IA y Derecho': 'columnas',
  'Derecho Laboral': 'columnas',
  Economía: 'grafico',
  Empresas: 'grilla',
  Internacional: 'globo',
  Argentina: 'grilla',
  Gastronomía: 'plato',
  Sociedad: 'multitud',
  Opinión: 'firma',
  'Inteligencia artificial': 'red',
};

const PALETAS = [
  { fondo: '#0B0B0C', trazo: '#F5F3EE', acento: '#426BFF' },
  { fondo: '#426BFF', trazo: '#F5F3EE', acento: '#050505' },
  { fondo: '#E9E6DF', trazo: '#111111', acento: '#426BFF' },
  { fondo: '#111111', trazo: '#A1A1AA', acento: '#F5F3EE' },
];

/** SVG de 800 × 500 (se recorta para llenar cualquier marco). */
export function portadaSVG(clave: string, tema: string, etiqueta = ''): string {
  const h = hash(`${clave}|${tema}`);
  const r = rng(h);
  const motivo = MOTIVO_POR_TEMA[tema] ?? (/ia|inteligencia|openai|claude|gemini|robot/i.test(tema) ? 'red' : 'grilla');
  const pal = PALETAS[h % PALETAS.length];
  const W = 800, H = 500;
  let cuerpo = '';
  const linea = (x1: number, y1: number, x2: number, y2: number, ancho = 1.5, color = pal.trazo, op = 1) =>
    `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="${ancho}" opacity="${op}"/>`;

  switch (motivo) {
    case 'columnas': {
      const n = 7 + Math.floor(r() * 6);
      const base = 380 + r() * 60;
      for (let i = 0; i < n; i++) {
        const x = 120 + (i * 560) / (n - 1);
        cuerpo += linea(x, 110 + r() * 30, x, base, 2 + r() * 5, pal.trazo, 0.85);
      }
      cuerpo += linea(90, base + 14, 710, base + 14, 3) + linea(100, 96, 700, 96, 3);
      cuerpo += `<circle cx="${(560 + r() * 140).toFixed(0)}" cy="${(70 + r() * 60).toFixed(0)}" r="${(26 + r() * 30).toFixed(0)}" fill="${pal.acento}"/>`;
      break;
    }
    case 'grafico': {
      let y = 380, d = 'M60 ' + y;
      for (let x = 60; x <= 740; x += 34) {
        y = Math.max(90, Math.min(420, y + (r() - 0.55) * 80));
        d += ` L${x} ${y.toFixed(0)}`;
      }
      for (let x = 80; x < 740; x += 52) cuerpo += `<rect x="${x}" y="${(300 + r() * 120).toFixed(0)}" width="22" height="300" fill="${pal.trazo}" opacity="0.18"/>`;
      cuerpo += `<path d="${d}" fill="none" stroke="${pal.acento}" stroke-width="5"/>`;
      break;
    }
    case 'globo': {
      const cx = 400 + (r() - 0.5) * 160, cy = 250, R = 170 + r() * 50;
      cuerpo += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${pal.trazo}" stroke-width="2"/>`;
      for (let i = 1; i < 6; i++) cuerpo += `<ellipse cx="${cx}" cy="${cy}" rx="${(R * i) / 6}" ry="${R}" fill="none" stroke="${pal.trazo}" stroke-width="1.2" opacity="0.7"/>`;
      for (let i = -2; i <= 2; i++) cuerpo += linea(cx - Math.sqrt(R * R - (i * R * 0.33) ** 2), cy + i * R * 0.33, cx + Math.sqrt(R * R - (i * R * 0.33) ** 2), cy + i * R * 0.33, 1.2, pal.trazo, 0.7);
      cuerpo += `<circle cx="${cx + (r() - 0.5) * R}" cy="${cy + (r() - 0.5) * R}" r="9" fill="${pal.acento}"/>`;
      break;
    }
    case 'red': {
      const pts = Array.from({ length: 26 }, () => [60 + r() * 680, 50 + r() * 400]);
      pts.forEach(([x, y], i) => {
        const [x2, y2] = pts[(i + 1 + Math.floor(r() * 5)) % pts.length];
        cuerpo += linea(x, y, x2, y2, 1.2, pal.trazo, 0.55);
      });
      pts.forEach(([x, y], i) => (cuerpo += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${i % 5 === 0 ? 9 : 4}" fill="${i % 5 === 0 ? pal.acento : pal.trazo}"/>`));
      break;
    }
    case 'plato': {
      const cx = 400 + (r() - 0.5) * 120, cy = 250;
      for (let i = 0; i < 5; i++) cuerpo += `<circle cx="${cx}" cy="${cy}" r="${70 + i * 34}" fill="none" stroke="${i === 1 ? pal.acento : pal.trazo}" stroke-width="${i === 1 ? 6 : 1.5}"/>`;
      cuerpo += linea(cx - 300, 110, cx - 300, 390, 3) + linea(cx + 300, 110, cx + 300, 390, 3);
      break;
    }
    case 'multitud': {
      for (let y = 70; y < 460; y += 28) for (let x = 60; x < 760; x += 28) {
        const destacado = r() < 0.05;
        cuerpo += `<circle cx="${x}" cy="${y}" r="${destacado ? 7 : 3}" fill="${destacado ? pal.acento : pal.trazo}" opacity="${destacado ? 1 : 0.6}"/>`;
      }
      break;
    }
    case 'firma': {
      cuerpo += `<g transform="translate(${(300 + r() * 120).toFixed(0)} 70) scale(3)" fill="none" stroke="${pal.trazo}" stroke-width="5"><path d="M22 18H80A21 21 0 0 1 80 60M32 60H84A21 21 0 0 1 84 102H22M60 18V102"/></g>`;
      cuerpo += `<circle cx="120" cy="120" r="40" fill="${pal.acento}"/>`;
      break;
    }
    default: {
      for (let x = 40; x < 780; x += 46) cuerpo += linea(x, 0, x, H, 1, pal.trazo, 0.25);
      for (let y = 30; y < 500; y += 46) cuerpo += linea(0, y, W, y, 1, pal.trazo, 0.25);
      const bx = 40 + Math.floor(r() * 14) * 46, by = 30 + Math.floor(r() * 8) * 46;
      cuerpo += `<rect x="${bx}" y="${by}" width="${46 * (2 + Math.floor(r() * 3))}" height="${46 * (1 + Math.floor(r() * 3))}" fill="${pal.acento}"/>`;
    }
  }
  const texto = etiqueta
    ? `<text x="32" y="${H - 28}" font-family="Geist Mono Variable, ui-monospace, monospace" font-size="18" fill="${pal.trazo}" opacity="0.8">${etiqueta.replace(/[<&>]/g, '')}</text>`
    : '';
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="${W}" height="${H}" fill="${pal.fondo}"/>${cuerpo}${texto}</svg>`;
}
