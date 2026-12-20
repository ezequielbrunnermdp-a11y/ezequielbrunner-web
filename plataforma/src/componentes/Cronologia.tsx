'use client';
// Línea de tiempo discreta: se puede resaltar un ámbito sin perder el resto de vista.
import { useMemo, useState } from 'react';
import type { Hito } from '@/lib/tipos';

export default function Cronologia({ hitos }: { hitos: Hito[] }) {
  const ambitos = useMemo(() => Array.from(new Set(hitos.map((h) => h.ambito))).filter(Boolean), [hitos]);
  const [ambito, setAmbito] = useState<string | null>(null);
  return (
    <div className="cronologia">
      <div className="cronologia__filtros" role="group" aria-label="Resaltar un ámbito">
        <button type="button" aria-pressed={ambito === null} onClick={() => setAmbito(null)}>
          Todo
        </button>
        {ambitos.map((a) => (
          <button key={a} type="button" aria-pressed={ambito === a} onClick={() => setAmbito(ambito === a ? null : a)}>
            {a}
          </button>
        ))}
      </div>
      <ol>
        {hitos.map((h) => (
          <li key={h.id} className="hito" data-atenuado={ambito && h.ambito !== ambito ? '1' : '0'}>
            <span className="hito__cuando">{h.cuando}</span>
            <span className="hito__marca" aria-hidden="true" />
            <div className="hito__contenido">
              <h3>{h.titulo}</h3>
              <p>{h.texto}</p>
              <span className="rotulo hito__ambito">{h.ambito}</span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
