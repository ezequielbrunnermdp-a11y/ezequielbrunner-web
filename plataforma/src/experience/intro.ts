// La introducción: partículas en caos que forman EB, después EZEQUIEL BRUNNER y finalmente
// aterrizan sobre las letras reales de la portada. Una vez por sesión y se puede omitir.

import type { Escenario } from './escenario';
import { FUENTE_DISPLAY } from './muestreo';

const CLAVE = 'eb:intro-vista';

export function introYaVista(): boolean {
  try {
    return sessionStorage.getItem(CLAVE) === '1';
  } catch {
    return false;
  }
}

function marcarVista() {
  try {
    sessionStorage.setItem(CLAVE, '1');
  } catch {
    /* sin almacenamiento: la intro se verá de nuevo, nada más */
  }
}

async function fuentesListas(limite = 1400) {
  const espera = new Promise((r) => setTimeout(r, limite));
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load(`600 100px ${FUENTE_DISPLAY}`),
      ]),
      espera,
    ]);
  } catch {
    /* seguimos con la fuente de respaldo */
  }
}

export interface OpcionesIntro {
  escenario: Escenario;
  /** los renglones del nombre en la portada, donde aterrizan las partículas */
  letras: () => HTMLElement[];
  /** muestra la portada (se llama una sola vez) */
  mostrar: () => void;
  omitir?: HTMLElement | null;
}

export async function ejecutarIntro({ escenario, letras, mostrar, omitir }: OpcionesIntro): Promise<void> {
  const esc = escenario;
  let terminada = false;
  const tiempos: number[] = [];
  const despues = (ms: number, fn: () => void) => tiempos.push(window.setTimeout(fn, ms));

  const final = (rapido: boolean) => {
    if (terminada) return;
    terminada = true;
    tiempos.forEach(clearTimeout);
    marcarVista();
    mostrar();
    esc.setModo('campo');
    esc.irA(esc.campo(), rapido ? 1.4 : 2.8, { escalonado: 0.85, vuelo: rapido ? 1.5 : 3.2 });
    omitir?.remove();
  };

  if (omitir) {
    omitir.hidden = false;
    omitir.addEventListener('click', () => final(true), { once: true });
  }
  addEventListener('keydown', (e) => e.key === 'Escape' && final(true), { once: true });

  await fuentesListas();
  esc.setModo('intro');
  esc.fijar(esc.caos());
  esc.iniciar();
  despues(90, () => esc.irA(esc.monograma(), 0.85, { escalonado: 0.5, vuelo: 2.6 }));
  despues(1150, () => esc.irA(esc.nombre(), 0.75, { escalonado: 0.42, vuelo: 1.3 }));
  despues(2050, () => {
    const objetivo = esc.sobreElementos(letras());
    esc.irA(objetivo, 0.5, { escalonado: 0.3, vuelo: 0.35, alTerminar: () => final(false) });
  });
}
