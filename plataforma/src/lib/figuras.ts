// Ilustraciones de línea para los proyectos del Laboratorio digital (no son capturas:
// dibujan la idea de cada herramienta). Usan currentColor y el azul como acento.

const A = 'var(--azul, #426BFF)';
const env = (cuerpo: string) =>
  `<svg viewBox="0 0 240 140" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${cuerpo}</svg>`;

const FIGURAS: Record<string, string> = {
  documentos: env(
    `<rect x="40" y="18" width="78" height="100" rx="3"/><rect x="54" y="28" width="78" height="100" rx="3" fill="var(--negro, #050505)"/>` +
      `<path d="M66 50h52M66 62h52M66 74h40M66 86h48M66 98h30"/>` +
      `<circle cx="160" cy="76" r="22"/><path d="M176 92l22 22"/><path d="M150 76h20" stroke="${A}" stroke-width="3"/>`,
  ),
  mensajes: env(
    `<rect x="20" y="24" width="72" height="26" rx="12"/><rect x="36" y="60" width="62" height="24" rx="12"/><rect x="20" y="94" width="56" height="22" rx="11"/>` +
      `<path d="M108 70h28M128 62l8 8-8 8" stroke="${A}" stroke-width="2.4"/>` +
      `<rect x="150" y="30" width="74" height="84" rx="4"/><path d="M162 50l6 6 10-12M162 72l6 6 10-12M162 94l6 6 10-12" stroke="${A}" stroke-width="2"/><path d="M186 52h26M186 74h26M186 96h20"/>`,
  ),
  auditoria: env(
    `<rect x="78" y="10" width="84" height="122" rx="12"/><path d="M110 20h20"/>` +
      `<circle cx="120" cy="58" r="22"/><path d="M120 36a22 22 0 1 1-20 31" stroke="${A}" stroke-width="4"/>` +
      `<path d="M92 92h56M92 104h40M92 116h48"/>`,
  ),
  modulos: env(
    `<rect x="24" y="20" width="56" height="44" rx="3"/><rect x="92" y="20" width="56" height="44" rx="3"/><rect x="160" y="20" width="56" height="44" rx="3"/>` +
      `<rect x="24" y="76" width="56" height="44" rx="3"/><rect x="92" y="76" width="56" height="44" rx="3"/><rect x="160" y="76" width="56" height="44" rx="3"/>` +
      `<path d="M32 54h40M100 54h28M168 54h12M32 110h40M100 110h40" stroke="${A}" stroke-width="3"/>`,
  ),
  red: env(
    `<circle cx="120" cy="70" r="16"/><circle cx="50" cy="40" r="11"/><circle cx="190" cy="36" r="11"/><circle cx="56" cy="110" r="11"/><circle cx="186" cy="108" r="11"/><circle cx="120" cy="18" r="8"/>` +
      `<path d="M61 44l44 18M179 40l-44 22M66 104l40-26M176 102l-42-24M120 26v28"/>` +
      `<circle cx="120" cy="70" r="5" fill="${A}" stroke="none"/>`,
  ),
  qr: env(
    `<rect x="64" y="14" width="112" height="112" rx="4"/>` +
      `<rect x="76" y="26" width="26" height="26"/><rect x="138" y="26" width="26" height="26"/><rect x="76" y="88" width="26" height="26"/>` +
      `<path d="M112 30h14M112 44h8M112 58h20M146 64v14M120 72h12M84 70h18M138 94h10M152 104h12M120 112h18M120 92v10" stroke="${A}" stroke-width="3"/>` +
      `<path d="M30 70c0-24 10-44 26-52M210 70c0 24-10 44-26 52"/>`,
  ),
  pedidos: env(
    `<rect x="24" y="18" width="92" height="104" rx="4"/><path d="M38 40h64M38 58h64M38 76h44M38 94h52"/>` +
      `<path d="M150 52l40-16 40 16-40 16z"/><path d="M150 52v44l40 18 40-18V52M190 68v46"/><path d="M128 70h14M136 62l8 8-8 8" stroke="${A}" stroke-width="2.4"/>`,
  ),
  grafico: env(
    `<path d="M20 120h200M20 120V20"/><rect x="36" y="80" width="18" height="40"/><rect x="66" y="64" width="18" height="56"/><rect x="96" y="88" width="18" height="32"/><rect x="126" y="52" width="18" height="68"/><rect x="156" y="70" width="18" height="50"/>` +
      `<path d="M30 92l40-24 30 18 30-38 30 14 40-30" stroke="${A}" stroke-width="2.6"/><circle cx="200" cy="30" r="10"/><path d="M200 12v6M200 42v6M182 30h6M212 30h6"/>`,
  ),
  ranking: env(
    `<path d="M40 30h150" stroke="${A}" stroke-width="10"/><path d="M40 54h124M40 78h104M40 102h80M40 126h56" stroke-width="10" opacity="0.45"/>` +
      `<circle cx="24" cy="30" r="6"/><path d="M204 30h20M214 22l10 8-10 8" />`,
  ),
  placas: env(
    `<rect x="40" y="36" width="72" height="72" rx="3" transform="rotate(-8 76 72)"/><rect x="84" y="28" width="72" height="72" rx="3" fill="var(--negro, #050505)"/>` +
      `<path d="M94 80h52M94 90h36"/><rect x="94" y="38" width="52" height="30" fill="${A}" stroke="none"/><rect x="128" y="40" width="72" height="72" rx="3" transform="rotate(8 164 76)"/>`,
  ),
  consumos: env(
    `<path d="M70 24h52l-8 78a6 6 0 0 1-6 6H84a6 6 0 0 1-6-6z"/><path d="M76 52h40"/>` +
      `<rect x="140" y="50" width="80" height="14" rx="7"/><rect x="140" y="50" width="48" height="14" rx="7" fill="${A}" stroke="none"/><path d="M140 84h80M140 98h56"/>`,
  ),
};

export function figuraSVG(clave: string): string {
  return FIGURAS[clave] ?? FIGURAS.red;
}
