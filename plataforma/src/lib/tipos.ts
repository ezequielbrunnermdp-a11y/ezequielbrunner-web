// Tipos de publicación (módulo liviano: lo usan también componentes del navegador).

export const TIPOS = ['doctrina', 'investigacion', 'opinion', 'ponencia', 'prensa', 'cita'] as const;
export type TipoPublicacion = (typeof TIPOS)[number];

export const NOMBRE_TIPO: Record<TipoPublicacion, string> = {
  doctrina: 'Doctrina',
  investigacion: 'Investigación',
  opinion: 'Opinión',
  ponencia: 'Ponencia',
  prensa: 'Prensa',
  cita: 'Cita',
};

export const NOMBRE_FILTRO: Record<TipoPublicacion, string> = {
  doctrina: 'Doctrina',
  investigacion: 'Investigación',
  opinion: 'Opinión',
  ponencia: 'Ponencias',
  prensa: 'Prensa',
  cita: 'Citas',
};

export type Publicacion = {
  id: string;
  tipo: TipoPublicacion;
  titulo: string;
  medio: string;
  pais: string;
  fecha: string | null;
  url: string;
  nota: string | null;
  idioma: 'es' | 'en';
  ambito: 'derecho' | 'gastronomia';
};

/** Fotos disponibles en public/img (las genera scripts/imagenes.mjs). */
export const FOTOS = {
  retrato: { anchos: [480, 720, 1040], ancho: 697, alto: 1046 },
  equipo: { anchos: [640, 1080, 1600], ancho: 1800, alto: 1200 },
  operacion: { anchos: [640, 1080, 1600], ancho: 1800, alto: 1200 },
  condor: { anchos: [640, 1080, 1600], ancho: 1920, alto: 1280 },
} as const;
export type NombreFoto = keyof typeof FOTOS;
