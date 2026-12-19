// Colecciones simples que se editan desde el panel con el mismo formulario: cada una dice qué
// tabla usa, qué campos tiene y cómo se validan. La acción del servidor solo acepta las
// colecciones de esta lista, así nadie puede escribir en otra tabla desde el navegador.

export type TipoCampo = 'texto' | 'textoLargo' | 'numero' | 'fecha' | 'url' | 'lista' | 'seleccion' | 'casilla' | 'archivo';

export interface Campo {
  nombre: string;
  etiqueta: string;
  tipo: TipoCampo;
  requerido?: boolean;
  ayuda?: string;
  opciones?: { valor: string; nombre: string }[];
  /** para «archivo»: dónde se guarda y qué se acepta */
  bucket?: 'medios' | 'documentos';
  acepta?: string;
  max?: number;
  ancho?: 'medio';
  /** para «lista»: un elemento por línea (si no, separados por comas o líneas) */
  porLinea?: boolean;
}

/** cómo se separan los elementos de un campo «lista» al leerlo y al mostrarlo */
export const separadorLista = (campo: Campo) => (campo.porLinea ? { leer: /\n+/, unir: '\n' } : { leer: /[,\n]+/, unir: ', ' });

export interface Coleccion {
  id: string;
  tabla: string;
  /** columna clave (slug o clave); si queda vacía se genera a partir de «desde» */
  clave: string;
  desde: string;
  singular: string;
  plural: string;
  descripcion: string;
  campos: Campo[];
  orden: { columna: string; ascendente: boolean }[];
  titulo: (fila: Record<string, unknown>) => string;
  detalle: (fila: Record<string, unknown>) => string;
  /** con columna «visible» se puede ocultar sin borrar */
  visible?: boolean;
}

const FECHA_AYUDA = 'AAAA-MM-DD, AAAA-MM o AAAA: solo lo que se sepa con certeza.';
const t = (v: unknown) => (v == null ? '' : String(v));

export const COLECCIONES: Record<string, Coleccion> = {
  publicaciones: {
    id: 'publicaciones',
    tabla: 'publicaciones',
    clave: 'slug',
    desde: 'titulo',
    singular: 'publicación',
    plural: 'Publicaciones',
    descripcion: 'Doctrina, investigación, ponencias y artículos de opinión publicados en otros medios. Solo trabajos reales, con su enlace o su PDF.',
    visible: true,
    orden: [{ columna: 'fecha', ascendente: false }],
    titulo: (f) => t(f.titulo),
    detalle: (f) => [t(f.medio), t(f.fecha)].filter(Boolean).join(' · '),
    campos: [
      { nombre: 'titulo', etiqueta: 'Título', tipo: 'texto', requerido: true, max: 300 },
      {
        nombre: 'tipo', etiqueta: 'Tipo', tipo: 'seleccion', requerido: true, ancho: 'medio',
        opciones: [
          { valor: 'doctrina', nombre: 'Doctrina' },
          { valor: 'investigacion', nombre: 'Investigación' },
          { valor: 'ponencia', nombre: 'Ponencia' },
          { valor: 'opinion', nombre: 'Opinión' },
        ],
      },
      { nombre: 'subtipo', etiqueta: 'Formato', tipo: 'texto', ancho: 'medio', ayuda: 'Para opinión: Carta al director, Carta de autor, Artículo de autor.' },
      { nombre: 'medio', etiqueta: 'Medio o editorial', tipo: 'texto', requerido: true, ancho: 'medio' },
      { nombre: 'fecha', etiqueta: 'Fecha', tipo: 'fecha', ancho: 'medio', ayuda: FECHA_AYUDA },
      { nombre: 'resumen', etiqueta: 'Resumen', tipo: 'textoLargo', max: 1500 },
      { nombre: 'url', etiqueta: 'Enlace a la publicación', tipo: 'url' },
      { nombre: 'enlace', etiqueta: 'Enlace complementario', tipo: 'url', ayuda: 'Por ejemplo, la reseña de la publicación.' },
      { nombre: 'pdf', etiqueta: 'PDF', tipo: 'archivo', bucket: 'documentos', acepta: 'application/pdf' },
      { nombre: 'codigo', etiqueta: 'Código o identificador', tipo: 'texto', ancho: 'medio', ayuda: 'Por ejemplo, el código SAIJ (DACF…).' },
      { nombre: 'idioma', etiqueta: 'Idioma', tipo: 'seleccion', ancho: 'medio', opciones: [{ valor: 'es', nombre: 'Español' }, { valor: 'en', nombre: 'Inglés' }, { valor: 'pt', nombre: 'Portugués' }] },
      { nombre: 'etiquetas', etiqueta: 'Etiquetas', tipo: 'lista', ayuda: 'Separadas por comas.' },
      { nombre: 'distincion', etiqueta: 'Distinción', tipo: 'texto', ayuda: 'Solo si existe y se puede verificar.' },
    ],
  },
  menciones: {
    id: 'menciones',
    tabla: 'menciones',
    clave: 'slug',
    desde: 'titulo',
    singular: 'mención',
    plural: 'Menciones',
    descripcion: 'Citas y referencias de instituciones a tu trabajo, con la fuente que lo acredita.',
    visible: true,
    orden: [{ columna: 'fecha', ascendente: false }],
    titulo: (f) => t(f.titulo),
    detalle: (f) => [t(f.institucion), t(f.fecha)].filter(Boolean).join(' · '),
    campos: [
      { nombre: 'titulo', etiqueta: 'Título', tipo: 'texto', requerido: true },
      { nombre: 'institucion', etiqueta: 'Institución', tipo: 'texto', requerido: true, ancho: 'medio' },
      { nombre: 'fecha', etiqueta: 'Fecha', tipo: 'fecha', ancho: 'medio', ayuda: FECHA_AYUDA },
      { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textoLargo', max: 1200 },
      { nombre: 'referencia', etiqueta: 'Referencia', tipo: 'texto', ayuda: 'Por ejemplo, número de dossier y sección.' },
      { nombre: 'url', etiqueta: 'Enlace a la fuente', tipo: 'url' },
    ],
  },
  prensa: {
    id: 'prensa',
    tabla: 'prensa',
    clave: 'slug',
    desde: 'titulo',
    singular: 'nota de prensa',
    plural: 'En los medios',
    descripcion: 'Notas, entrevistas y reseñas en medios sobre tu trabajo.',
    visible: true,
    orden: [{ columna: 'fecha', ascendente: false }],
    titulo: (f) => t(f.titulo),
    detalle: (f) => [t(f.medio), t(f.fecha)].filter(Boolean).join(' · '),
    campos: [
      { nombre: 'titulo', etiqueta: 'Título de la nota', tipo: 'texto', requerido: true },
      { nombre: 'medio', etiqueta: 'Medio', tipo: 'texto', requerido: true, ancho: 'medio' },
      { nombre: 'fecha', etiqueta: 'Fecha', tipo: 'fecha', ancho: 'medio', ayuda: FECHA_AYUDA },
      {
        nombre: 'tipo', etiqueta: 'Tipo', tipo: 'seleccion', ancho: 'medio',
        opciones: [
          { valor: 'Nota', nombre: 'Nota' },
          { valor: 'Entrevista', nombre: 'Entrevista' },
          { valor: 'Reseña', nombre: 'Reseña' },
          { valor: 'Columna', nombre: 'Columna' },
        ],
      },
      { nombre: 'tema', etiqueta: 'Tema', tipo: 'texto', ancho: 'medio' },
      { nombre: 'url', etiqueta: 'Enlace', tipo: 'url', requerido: true },
    ],
  },
  trayectoria: {
    id: 'trayectoria',
    tabla: 'trayectoria',
    clave: 'clave',
    desde: 'titulo',
    singular: 'hito',
    plural: 'Cronología',
    descripcion: 'Los hitos de la cronología de «Sobre mí», en orden. El ámbito agrupa los filtros (Gastronomía, Derecho, Tecnología…).',
    visible: true,
    orden: [{ columna: 'orden', ascendente: true }],
    titulo: (f) => t(f.titulo),
    detalle: (f) => [t(f.cuando), t(f.ambito)].filter(Boolean).join(' · '),
    campos: [
      { nombre: 'titulo', etiqueta: 'Título', tipo: 'texto', requerido: true },
      { nombre: 'cuando', etiqueta: 'Cuándo', tipo: 'texto', requerido: true, ancho: 'medio', ayuda: 'Por ejemplo: 2024, Abril de 2026, En curso.' },
      { nombre: 'ambito', etiqueta: 'Ámbito', tipo: 'texto', ancho: 'medio' },
      { nombre: 'orden', etiqueta: 'Orden', tipo: 'numero', ancho: 'medio', ayuda: 'Los números más bajos van primero.' },
      { nombre: 'texto', etiqueta: 'Texto', tipo: 'textoLargo', max: 1500 },
      { nombre: 'foto', etiqueta: 'Foto', tipo: 'archivo', bucket: 'medios', acepta: 'image/*' },
    ],
  },
  proyectos: {
    id: 'proyectos',
    tabla: 'proyectos',
    clave: 'slug',
    desde: 'nombre',
    singular: 'proyecto',
    plural: 'Proyectos',
    descripcion: 'Herramientas y desarrollos de la sección Tecnología e IA. El estado dice la verdad: en funcionamiento, MVP o prototipo.',
    visible: true,
    orden: [{ columna: 'orden', ascendente: true }],
    titulo: (f) => t(f.nombre),
    detalle: (f) => [t(f.estado), t(f.anio)].filter(Boolean).join(' · '),
    campos: [
      { nombre: 'nombre', etiqueta: 'Nombre', tipo: 'texto', requerido: true, ancho: 'medio' },
      { nombre: 'tipo', etiqueta: 'Tipo', tipo: 'texto', ancho: 'medio', ayuda: 'Aplicación web, automatización…' },
      {
        nombre: 'estado', etiqueta: 'Estado', tipo: 'seleccion', ancho: 'medio',
        opciones: [
          { valor: 'En funcionamiento', nombre: 'En funcionamiento' },
          { valor: 'Publicado', nombre: 'Publicado' },
          { valor: 'MVP', nombre: 'MVP' },
          { valor: 'Prototipo', nombre: 'Prototipo' },
        ],
      },
      { nombre: 'anio', etiqueta: 'Año', tipo: 'texto', ancho: 'medio' },
      { nombre: 'orden', etiqueta: 'Orden', tipo: 'numero', ancho: 'medio' },
      { nombre: 'resumen', etiqueta: 'Resumen', tipo: 'textoLargo', max: 600 },
      { nombre: 'detalle', etiqueta: 'Detalle', tipo: 'textoLargo', max: 3000 },
      { nombre: 'funciones', etiqueta: 'Funciones', tipo: 'lista', porLinea: true, ayuda: 'Una por línea.' },
      { nombre: 'tecnologia', etiqueta: 'Tecnología', tipo: 'lista', ayuda: 'Separada por comas.' },
    ],
  },
  categorias: {
    id: 'categorias',
    tabla: 'categorias',
    clave: 'slug',
    desde: 'nombre',
    singular: 'categoría',
    plural: 'Categorías',
    descripcion: 'Las secciones de Novedades IA. Si borrás una, sus notas quedan sin categoría hasta que les asignes otra.',
    orden: [{ columna: 'orden', ascendente: true }],
    titulo: (f) => t(f.nombre),
    detalle: (f) => t(f.descripcion),
    campos: [
      { nombre: 'nombre', etiqueta: 'Nombre', tipo: 'texto', requerido: true, ancho: 'medio', max: 60 },
      { nombre: 'orden', etiqueta: 'Orden', tipo: 'numero', ancho: 'medio' },
      { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textoLargo', max: 300 },
    ],
  },
};

export function coleccion(id: string): Coleccion | null {
  return Object.prototype.hasOwnProperty.call(COLECCIONES, id) ? COLECCIONES[id] : null;
}

const FECHA = /^\d{4}(-\d{2}(-\d{2})?)?$/;
const URL_OK = /^(https?:\/\/[^\s]+|\/[^\s]*)$/i;

/** Convierte el formulario en una fila de la tabla. Devuelve los errores por campo. */
export function filaDesdeFormulario(c: Coleccion, datos: FormData): { fila: Record<string, unknown>; errores: Record<string, string> } {
  const fila: Record<string, unknown> = {};
  const errores: Record<string, string> = {};
  for (const campo of c.campos) {
    const crudo = datos.get(campo.nombre);
    const valor = typeof crudo === 'string' ? crudo.trim() : '';
    if (campo.tipo === 'casilla') {
      fila[campo.nombre] = crudo === 'on';
      continue;
    }
    if (campo.requerido && !valor) {
      errores[campo.nombre] = 'Este campo es obligatorio.';
      continue;
    }
    if (campo.max && valor.length > campo.max) {
      errores[campo.nombre] = `Máximo ${campo.max} caracteres.`;
      continue;
    }
    switch (campo.tipo) {
      case 'numero': {
        const n = valor ? Number(valor) : 0;
        if (!Number.isFinite(n)) errores[campo.nombre] = 'Tiene que ser un número.';
        else fila[campo.nombre] = Math.round(n);
        break;
      }
      case 'fecha':
        if (valor && !FECHA.test(valor)) errores[campo.nombre] = 'Usá AAAA-MM-DD, AAAA-MM o AAAA.';
        else fila[campo.nombre] = valor || null;
        break;
      case 'url':
      case 'archivo':
        if (valor && !URL_OK.test(valor)) errores[campo.nombre] = 'Tiene que ser una dirección que empiece con https://';
        else fila[campo.nombre] = valor;
        break;
      case 'lista':
        fila[campo.nombre] = valor
          .split(separadorLista(campo).leer)
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 40);
        break;
      case 'seleccion':
        if (valor && campo.opciones && !campo.opciones.some((o) => o.valor === valor)) errores[campo.nombre] = 'Opción no válida.';
        else fila[campo.nombre] = valor || (campo.opciones?.[0]?.valor ?? null);
        break;
      case 'textoLargo':
        fila[campo.nombre] = valor;
        break;
      default:
        // vacío se guarda como texto vacío: el sitio lo trata igual que «sin dato»
        fila[campo.nombre] = valor;
    }
  }
  if (c.visible) fila.visible = datos.get('visible') === 'on';
  return { fila, errores };
}
