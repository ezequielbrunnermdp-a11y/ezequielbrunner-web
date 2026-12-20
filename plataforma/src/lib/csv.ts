// Lector de CSV (RFC 4180): comillas, comillas dobles escapadas, comas y saltos de línea dentro de campos.

export function leerCsv(texto: string): string[][] {
  const filas: string[][] = [];
  let fila: string[] = [];
  let campo = '';
  let comillas = false;
  const s = texto.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (comillas) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          campo += '"';
          i++;
        } else comillas = false;
      } else campo += c;
      continue;
    }
    if (c === '"') comillas = true;
    else if (c === ',') {
      fila.push(campo);
      campo = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      fila.push(campo);
      filas.push(fila);
      fila = [];
      campo = '';
    } else campo += c;
  }
  if (campo !== '' || fila.length) {
    fila.push(campo);
    filas.push(fila);
  }
  return filas;
}

/** Nombre de columna comparable: minúsculas, sin tildes, sin texto entre paréntesis ni espacios extra. */
export function normalizar(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\(.*?\)/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Convierte filas en objetos usando la primera fila como encabezado (normalizado). Saltea filas vacías. */
export function comoObjetos(filas: string[][]): Record<string, string>[] {
  const [encabezado, ...resto] = filas;
  if (!encabezado) return [];
  const claves = encabezado.map(normalizar);
  return resto
    .filter((f) => f.some((v) => v.trim() !== ''))
    .map((f) => Object.fromEntries(claves.map((k, i) => [k, (f[i] ?? '').trim()])));
}
