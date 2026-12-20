// Una nota de Novedades IA en sus distintas escalas. Toda la tarjeta es un solo enlace
// (el del título), así se lee bien con lector de pantalla y se toca fácil en el celular.
import Link from 'next/link';
import { fechaCorta, fechaLarga } from '@/lib/formato';
import { etiquetaTipo, portadaDe, rutaArticulo, type ResumenNota } from '@/lib/novedades';

type Props = {
  nota: ResumenNota;
  categoria: string;
  variante?: 'principal' | 'secundaria' | 'lista';
  imagen?: boolean;
  prioridad?: boolean;
  nivel?: 2 | 3;
  sizes?: string;
  /** aparece al entrar en pantalla, con este orden de escalonado */
  revelar?: number;
};

export function Meta({ nota }: { nota: ResumenNota }) {
  return (
    <p className="meta">
      {nota.medio ? <span>{nota.medio}</span> : nota.fuente ? <span>Fuente: {nota.fuente}</span> : <span>Ezequiel Brunner</span>}
      {nota.publicadoEn ? <time dateTime={nota.publicadoEn}>{fechaLarga(nota.publicadoEn.slice(0, 10))}</time> : null}
      {nota.lectura ? <span>{nota.lectura} min de lectura</span> : null}
    </p>
  );
}

export default function Nota({ nota, categoria, variante = 'secundaria', imagen = true, prioridad = false, nivel = 3, sizes, revelar }: Props) {
  const portada = portadaDe(nota);
  const rev = revelar === undefined ? {} : { 'data-revelar': '', style: { ['--i' as string]: revelar } };
  const Titulo = nivel === 2 ? 'h2' : 'h3';
  const img = imagen ? (
    <div className="nota__imagen">
      <img
        src={portada.src}
        srcSet={portada.srcSet}
        sizes={sizes ?? (variante === 'principal' ? '(max-width: 960px) 100vw, 66vw' : variante === 'lista' ? '220px' : '(max-width: 960px) 100vw, 33vw')}
        alt={portada.alt}
        loading={prioridad ? 'eager' : 'lazy'}
        fetchPriority={prioridad ? 'high' : undefined}
        decoding="async"
        width={1600}
        height={1000}
      />
    </div>
  ) : null;

  const cuerpo = (
    <>
      <div className="nota__rotulo">
        <span className="rotulo">{categoria}</span>
        <span className="rotulo">{etiquetaTipo(nota)}</span>
      </div>
      <Titulo className="nota__titulo">
        <Link href={rutaArticulo(nota)} className="nota__vinculo">
          <span className="subrayar">{nota.titulo}</span>
        </Link>
      </Titulo>
      {nota.bajada && variante !== 'secundaria' ? <p className="nota__bajada">{nota.bajada}</p> : null}
      <Meta nota={nota} />
    </>
  );

  if (variante === 'lista') {
    return (
      <article className="nota nota--lista" {...rev}>
        <p className="nota__cuando rotulo">{nota.publicadoEn ? fechaCorta(nota.publicadoEn.slice(0, 10)) : <span aria-label="Fecha no registrada">—</span>}</p>
        <div className="nota__cuerpo">{cuerpo}</div>
        {img}
      </article>
    );
  }

  return (
    <article className={`nota nota--${variante}`} {...rev}>
      {img}
      {cuerpo}
    </article>
  );
}
