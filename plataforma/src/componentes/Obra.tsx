// Una fila del listado de publicaciones: enlaza siempre a la fuente original.
import { fechaCorta } from '@/lib/fechas';
import { NOMBRE_TIPO, type Publicacion } from '@/lib/tipos';
import { FlechaExterna, OtraPestania } from './Iconos';

export default function Obra({ obra, conTipo = true }: { obra: Publicacion; conTipo?: boolean }) {
  return (
    <li className="obra">
      <a className="obra__enlace" href={obra.url} target="_blank" rel="noopener noreferrer">
        {conTipo && <span className="obra__tipo">{NOMBRE_TIPO[obra.tipo]}</span>}
        <span className="obra__cuerpo">
          <span className="obra__titulo" lang={obra.idioma === 'en' ? 'en' : undefined}>
            {obra.titulo}
          </span>
          {obra.nota && <span className="obra__nota">{obra.nota}</span>}
        </span>
        <span className="obra__meta">
          <span className="obra__medio">{obra.medio}</span>
          <span className="obra__fecha">{fechaCorta(obra.fecha)}</span>
        </span>
        <FlechaExterna className="icono obra__flecha" />
        <OtraPestania />
      </a>
    </li>
  );
}
