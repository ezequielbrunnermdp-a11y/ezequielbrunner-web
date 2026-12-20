'use client';
// Compartir sin rastreadores: enlaces directos a cada red y copia del enlace.
import { useEffect, useState } from 'react';
import { Compartir as IconoCompartir, Enlace, Hecho, LinkedIn, WhatsApp, X } from './Iconos';

type Props = { url: string; titulo: string; vertical?: boolean };

export default function Compartir({ url, titulo, vertical = false }: Props) {
  const [copiado, setCopiado] = useState(false);
  const [nativo, setNativo] = useState(false);

  useEffect(() => {
    setNativo(typeof navigator !== 'undefined' && 'share' in navigator && matchMedia('(pointer: coarse)').matches);
  }, []);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const t = document.createElement('textarea');
      t.value = url;
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 1800);
  };

  const t = encodeURIComponent(titulo);
  const u = encodeURIComponent(url);

  return (
    <div className={`compartir${vertical ? ' compartir--vertical' : ''}`} role="group" aria-label="Compartir">
      {nativo ? (
        <button type="button" className="compartir__boton" onClick={() => navigator.share({ title: titulo, url }).catch(() => {})} aria-label="Compartir">
          <IconoCompartir />
        </button>
      ) : null}
      <a className="compartir__boton" href={`https://wa.me/?text=${t}%20${u}`} target="_blank" rel="noopener noreferrer" aria-label="Compartir por WhatsApp">
        <WhatsApp />
      </a>
      <a className="compartir__boton" href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} target="_blank" rel="noopener noreferrer" aria-label="Compartir en LinkedIn">
        <LinkedIn />
      </a>
      <a className="compartir__boton" href={`https://x.com/intent/post?text=${t}&url=${u}`} target="_blank" rel="noopener noreferrer" aria-label="Compartir en X">
        <X />
      </a>
      <button type="button" className="compartir__boton" onClick={copiar} data-hecho={copiado ? '1' : '0'} aria-label={copiado ? 'Enlace copiado' : 'Copiar enlace'}>
        {copiado ? <Hecho /> : <Enlace />}
      </button>
      <span className="solo-lectores" aria-live="polite">
        {copiado ? 'Enlace copiado' : ''}
      </span>
    </div>
  );
}
