// Modelo de contenido de la plataforma. Es el mismo para los archivos locales (content/*.json)
// y para la base de datos (supabase/migraciones).

export type TipoPublicacion = 'doctrina' | 'investigacion' | 'ponencia' | 'opinion';

export interface Publicacion {
  slug: string;
  tipo: TipoPublicacion;
  /** para opinión: Artículo de autor, Carta al director, Carta de autor */
  subtipo?: string | null;
  titulo: string;
  medio: string;
  /** 'AAAA-MM-DD', 'AAAA-MM' o 'AAAA' (solo lo que se sabe) */
  fecha: string | null;
  resumen: string | null;
  url: string;
  /** cuando el enlace no es la publicación sino, por ejemplo, su reseña */
  enlace?: string | null;
  /** PDF subido desde el panel (dirección pública del archivo) */
  pdf: string | null;
  codigo: string | null;
  etiquetas: string[];
  idioma: string;
  distincion?: string | null;
}

export interface NotaPrensa {
  slug: string;
  medio: string;
  titulo: string;
  fecha: string | null;
  url: string;
  tema: string;
  tipo: string;
}

export interface Mencion {
  slug: string;
  titulo: string;
  institucion: string;
  fecha: string | null;
  descripcion: string;
  referencia: string | null;
  url: string;
}

export interface Hito {
  id: string;
  cuando: string;
  orden: number;
  ambito: string;
  titulo: string;
  texto: string;
  foto?: string | null;
}

export interface Proyecto {
  slug: string;
  nombre: string;
  tipo: string;
  estado: string;
  anio: string;
  resumen: string;
  detalle: string;
  funciones: string[];
  tecnologia: string[];
}

export interface Categoria {
  slug: string;
  nombre: string;
  descripcion: string;
  orden: number;
}

export type TipoArticulo = 'noticia' | 'opinion' | 'analisis';
export type EstadoArticulo = 'borrador' | 'programado' | 'publicado';

/** Una pieza de Novedades IA: noticia comentada, análisis u opinión. */
export interface Articulo {
  id?: string;
  slug: string;
  tipo: TipoArticulo;
  /** Carta al director, Columna, Entrevista… (opcional) */
  formato: string | null;
  titulo: string;
  bajada: string;
  /** Markdown. Vacío cuando la pieza se publicó en otro medio y se enlaza. */
  cuerpo: string;
  categoria: string;
  etiquetas: string[];
  portada: string | null;
  portadaAlt: string | null;
  portadaCredito: string | null;
  /** YouTube o Vimeo */
  video: string | null;
  /** Fuente original de la información (noticias) */
  fuente: string | null;
  fuenteUrl: string | null;
  /** Medio donde se publicó originalmente (opinión publicada afuera) */
  medio: string | null;
  urlExterna: string | null;
  /** El texto se redactó con asistencia de IA y lo revisó el autor */
  asistidaIA: boolean;
  destacado: boolean;
  estado: EstadoArticulo;
  /** ISO. Null cuando no se conoce la fecha original. */
  publicadoEn: string | null;
  actualizadoEn: string | null;
}

export interface Perfil {
  nombre: string;
  nombreCompleto: string;
  ubicacion: string;
  coordenadas: string;
  areas: string[];
  frase: string;
  rol: string;
  estudios: string;
  descripcionCorta: string;
  bio: string[];
  datos: { k: string; v: string }[];
  aclaracion: string;
  enlaces: { email: string; linkedin: string; aboutme: string; instagram: string | null };
  fotos: { retrato: string; retratoChico: string };
}

export interface Fuente {
  id: string;
  nombre: string;
  url: string;
  seccion: string;
  temas: string[];
  idioma: string;
  activa: boolean;
}

/** Nota detectada en una fuente para que el autor decida si la comenta. Nunca se publica sola. */
export interface Sugerencia {
  id: string;
  fuente: string;
  titulo: string;
  url: string;
  extracto: string | null;
  publicadaEn: string | null;
  estado: 'nueva' | 'usada' | 'descartada';
}

/** Todo lo que necesitan las vistas públicas, ya leído. */
export interface Biblioteca {
  perfil: Perfil;
  articulos: Articulo[];
  categorias: Categoria[];
  publicaciones: Publicacion[];
  menciones: Mencion[];
  prensa: NotaPrensa[];
  trayectoria: Hito[];
  proyectos: Proyecto[];
}
