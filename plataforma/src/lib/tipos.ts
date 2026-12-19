// Modelo de contenido de la plataforma. El mismo para los archivos locales (content/*.json)
// y para la base de datos (supabase/migrations).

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
  imagen?: string | null;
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
  foto?: string;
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
  figura: string;
  demo?: string;
}

export interface HitoIA {
  anio: string;
  titulo: string;
  texto: string;
}

export interface Fuente {
  id: string;
  nombre: string;
  url: string;
  seccion: 'actualidad' | 'ia';
  temas: string[];
  idioma: string;
  activa: boolean;
}

export type EstadoNoticia = 'pendiente' | 'aprobada' | 'rechazada' | 'publicada';

/** Una noticia externa: siempre resumida con palabras propias y con enlace a su fuente. */
export interface Noticia {
  id: string;
  slug: string;
  seccion: 'actualidad' | 'ia';
  categoria: string;
  temas: string[];
  titulo: string;
  resumen: string;
  fuente: string;
  fuenteUrl: string;
  autorOriginal?: string | null;
  publicadaEn: string; // ISO con hora, de la fuente
  estado: EstadoNoticia;
  publicarDesde?: string | null; // programación
  resumenIA?: boolean;
}

/** Artículo propio (La mirada de Ezequiel) escrito en la plataforma. */
export interface Articulo {
  slug: string;
  titulo: string;
  bajada: string;
  cuerpo: string; // markdown
  categoria: string;
  publicadoEn: string;
  portada?: string | null;
  estado: 'borrador' | 'programado' | 'publicado';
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
  fotos: { retrato: string; retratoRecorte: string };
}
