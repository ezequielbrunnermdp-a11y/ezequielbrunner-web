// Normalización de los datos de una visita (sin datos personales).

export function dominioDe(referente: unknown): string | null {
  if (typeof referente !== 'string' || !referente) return null;
  if (referente === 'interno') return 'interno';
  try {
    return new URL(referente).hostname.replace(/^www\./, '').slice(0, 120);
  } catch {
    return null;
  }
}

export function dispositivoDe(ua: string): 'celular' | 'tableta' | 'computadora' {
  if (/iPad|Tablet/i.test(ua)) return 'tableta';
  if (/Mobi|iPhone|Android/i.test(ua)) return 'celular';
  return 'computadora';
}
