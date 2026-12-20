// Foto real en AVIF/WebP con varios anchos (ver scripts/imagenes.mjs).
import { FOTOS, type NombreFoto } from '@/lib/tipos';

type Props = {
  nombre: NombreFoto;
  alt: string;
  sizes: string;
  prioridad?: boolean;
  className?: string;
};

export default function Foto({ nombre, alt, sizes, prioridad = false, className }: Props) {
  const { anchos, ancho, alto } = FOTOS[nombre];
  const serie = (ext: string) => anchos.map((w) => `/img/${nombre}-${w}.${ext} ${w}w`).join(', ');
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={serie('avif')} sizes={sizes} />
      <img
        src={`/img/${nombre}-${anchos[1]}.webp`}
        srcSet={serie('webp')}
        sizes={sizes}
        alt={alt}
        width={ancho}
        height={alto}
        loading={prioridad ? 'eager' : 'lazy'}
        fetchPriority={prioridad ? 'high' : 'auto'}
        decoding="async"
      />
    </picture>
  );
}
