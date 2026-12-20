'use client';
// Campo para subir una foto o un PDF (o pegar una dirección). Guarda la dirección pública en un
// campo del formulario con el nombre indicado.
import { useId, useRef, useState } from 'react';
import { subirArchivo } from './subir';

type Props = {
  nombre: string;
  etiqueta: string;
  valor?: string | null;
  bucket: 'medios' | 'documentos';
  acepta?: string;
  ayuda?: string;
};

export default function CampoArchivo({ nombre, etiqueta, valor, bucket, acepta, ayuda }: Props) {
  const [url, setUrl] = useState(valor ?? '');
  const [estado, setEstado] = useState<'' | 'subiendo' | 'error'>('');
  const [error, setError] = useState('');
  const selector = useRef<HTMLInputElement>(null);
  const id = useId();
  const esImagen = bucket === 'medios';

  async function elegir(archivo: File | undefined) {
    if (!archivo) return;
    // las fotos se achican antes de subir; los PDF pasan tal cual (límite del almacenamiento: 25 MB)
    const limite = esImagen ? 40 : 25;
    if (archivo.size > limite * 1024 * 1024) {
      setEstado('error');
      setError(`El archivo pesa más de ${limite} MB.`);
      return;
    }
    setEstado('subiendo');
    setError('');
    try {
      setUrl(await subirArchivo(archivo, bucket));
      setEstado('');
    } catch (e) {
      setEstado('error');
      setError(e instanceof Error ? `No se pudo subir: ${e.message}` : 'No se pudo subir.');
    } finally {
      if (selector.current) selector.current.value = '';
    }
  }

  return (
    <div className="campo campo--archivo">
      <label htmlFor={id}>{etiqueta}</label>
      <div className="archivo">
        {url && esImagen ? <img className="archivo__vista" src={url} alt="" /> : null}
        <div className="archivo__controles">
          <input id={id} name={nombre} type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" />
          <div className="archivo__botones">
            <button type="button" className="btn btn--linea" onClick={() => selector.current?.click()} disabled={estado === 'subiendo'}>
              {estado === 'subiendo' ? 'Subiendo…' : esImagen ? 'Subir foto' : 'Subir PDF'}
            </button>
            {url ? (
              <>
                <a className="btn btn--texto" href={url} target="_blank" rel="noopener noreferrer">
                  Ver
                </a>
                <button type="button" className="btn btn--texto" onClick={() => setUrl('')}>
                  Quitar
                </button>
              </>
            ) : null}
          </div>
          <input ref={selector} type="file" hidden accept={acepta ?? (esImagen ? 'image/*' : 'application/pdf')} onChange={(e) => elegir(e.target.files?.[0])} />
        </div>
      </div>
      {ayuda ? <span className="campo__ayuda">{ayuda}</span> : null}
      {estado === 'error' ? (
        <span className="campo__error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
