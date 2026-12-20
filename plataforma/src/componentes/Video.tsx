'use client';
// Video incrustado con fachada: el reproductor de YouTube o Vimeo (y sus cookies) se carga
// recién cuando la persona toca «Reproducir».
import { useState } from 'react';
import { videoIncrustado } from '@/lib/novedades';
import { FlechaAfuera, Reproducir } from './Iconos';

export default function Video({ url, titulo }: { url: string; titulo: string }) {
  const [activo, setActivo] = useState(false);
  const v = videoIncrustado(url);
  if (!v) {
    return (
      <p>
        <a href={url} target="_blank" rel="noopener noreferrer" className="enlace">
          Ver el video <FlechaAfuera />
        </a>
      </p>
    );
  }
  return (
    <div className="video">
      {activo ? (
        <iframe src={v.src} title={titulo} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
      ) : (
        <button type="button" className="video__boton" onClick={() => setActivo(true)} aria-label={`Reproducir el video: ${titulo}`}>
          <span>
            <Reproducir /> Reproducir video
          </span>
          <small className="video__aviso">Se reproduce desde {v.proveedor}</small>
        </button>
      )}
    </div>
  );
}
