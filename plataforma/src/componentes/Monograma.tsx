import { MONOGRAMA_TRAZOS, MONOGRAMA_VIEWBOX } from '@/experience/monograma';

export default function Monograma({ className = 'eb', grosor = 6.5, titulo = 'Ezequiel Brunner' }: { className?: string; grosor?: number; titulo?: string }) {
  return (
    <svg className={className} viewBox={MONOGRAMA_VIEWBOX} role="img" aria-label={titulo} focusable="false">
      <path d={MONOGRAMA_TRAZOS.join('')} fill="none" stroke="currentColor" strokeWidth={grosor} strokeLinejoin="miter" strokeLinecap="butt" />
    </svg>
  );
}
