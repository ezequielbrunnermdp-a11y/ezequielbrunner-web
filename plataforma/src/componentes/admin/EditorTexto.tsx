'use client';
// Editor del cuerpo de la nota: Markdown con una barra de herramientas pensada para el celular
// (sin atajos que requieran teclado físico) y una pestaña para ver cómo queda.
import { useMemo, useRef, useState } from 'react';
import { markdownAHtml } from '@/lib/markdown';
import { subirArchivo } from './subir';

type Accion = { nombre: string; titulo: string; aplicar: (sel: string) => { antes: string; texto: string; despues: string; bloque?: boolean } };

const ACCIONES: Accion[] = [
  { nombre: 'Subtítulo', titulo: 'Subtítulo de sección', aplicar: (s) => ({ antes: '## ', texto: s || 'Subtítulo', despues: '', bloque: true }) },
  { nombre: 'Negrita', titulo: 'Negrita', aplicar: (s) => ({ antes: '**', texto: s || 'texto', despues: '**' }) },
  { nombre: 'Cursiva', titulo: 'Cursiva', aplicar: (s) => ({ antes: '_', texto: s || 'texto', despues: '_' }) },
  { nombre: 'Cita', titulo: 'Cita destacada', aplicar: (s) => ({ antes: '> ', texto: s || 'Cita', despues: '', bloque: true }) },
  { nombre: 'Lista', titulo: 'Lista con viñetas', aplicar: (s) => ({ antes: '- ', texto: (s || 'Elemento').replace(/\n/g, '\n- '), despues: '', bloque: true }) },
  { nombre: 'Enlace', titulo: 'Enlace', aplicar: (s) => ({ antes: '[', texto: s || 'texto del enlace', despues: '](https://)' }) },
];

export default function EditorTexto({ nombre, valor, error }: { nombre: string; valor: string; error?: boolean }) {
  const [texto, setTexto] = useState(valor);
  const [modo, setModo] = useState<'escribir' | 'ver'>('escribir');
  const [subiendo, setSubiendo] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const selector = useRef<HTMLInputElement>(null);
  const html = useMemo(() => (modo === 'ver' ? markdownAHtml(texto) : ''), [modo, texto]);
  const palabras = useMemo(() => (texto.trim() ? texto.trim().split(/\s+/).length : 0), [texto]);

  function insertar(accion: ReturnType<Accion['aplicar']>) {
    const el = area.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b, value } = el;
    const previo = value.slice(0, a);
    const salto = accion.bloque && previo && !previo.endsWith('\n\n') ? (previo.endsWith('\n') ? '\n' : '\n\n') : '';
    const nuevo = `${previo}${salto}${accion.antes}${accion.texto}${accion.despues}${value.slice(b)}`;
    setTexto(nuevo);
    const inicio = a + salto.length + accion.antes.length;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(inicio, inicio + accion.texto.length);
    });
  }

  async function imagen(archivo: File | undefined) {
    if (!archivo) return;
    setSubiendo(true);
    try {
      const url = await subirArchivo(archivo, 'medios');
      const epigrafe = window.prompt('Epígrafe de la foto (opcional, incluí el crédito si no es tuya):', '') ?? '';
      insertar({ antes: '', texto: `![${epigrafe.replace(/[[\]]/g, '')}](${url}${epigrafe ? ` "${epigrafe.replace(/"/g, '')}"` : ''})`, despues: '', bloque: true });
    } catch (e) {
      window.alert(e instanceof Error ? `No se pudo subir la foto: ${e.message}` : 'No se pudo subir la foto.');
    } finally {
      setSubiendo(false);
      if (selector.current) selector.current.value = '';
    }
  }

  return (
    <div className="editor" data-error={error ? '1' : undefined}>
      <div className="editor__barra" role="toolbar" aria-label="Formato del texto">
        <div className="editor__modos" role="tablist">
          <button type="button" role="tab" aria-selected={modo === 'escribir'} onClick={() => setModo('escribir')}>
            Escribir
          </button>
          <button type="button" role="tab" aria-selected={modo === 'ver'} onClick={() => setModo('ver')}>
            Ver
          </button>
        </div>
        {modo === 'escribir' ? (
          <div className="editor__herramientas">
            {ACCIONES.map((a) => (
              <button key={a.nombre} type="button" title={a.titulo} onClick={() => insertar(a.aplicar(area.current ? area.current.value.slice(area.current.selectionStart, area.current.selectionEnd) : ''))}>
                {a.nombre}
              </button>
            ))}
            <button type="button" onClick={() => selector.current?.click()} disabled={subiendo}>
              {subiendo ? 'Subiendo…' : 'Foto'}
            </button>
            <input ref={selector} type="file" accept="image/*" hidden onChange={(e) => imagen(e.target.files?.[0])} />
          </div>
        ) : null}
      </div>
      <textarea
        ref={area}
        id={nombre}
        name={nombre}
        className="editor__texto"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        hidden={modo === 'ver'}
        rows={18}
        spellCheck
        placeholder="Escribí la nota. Un párrafo por bloque; dejá una línea en blanco entre párrafos."
        aria-describedby="ayuda-cuerpo"
      />
      {modo === 'ver' ? (
        <div className="editor__vista prosa" dangerouslySetInnerHTML={{ __html: html || '<p>(Sin texto todavía)</p>' }} />
      ) : null}
      <p className="campo__ayuda" id="ayuda-cuerpo">
        {palabras ? `${palabras} ${palabras === 1 ? 'palabra' : 'palabras'} · ${Math.max(1, Math.round(palabras / 220))} min de lectura.` : 'Sin texto todavía.'} Formato Markdown: **negrita**, _cursiva_, ## subtítulo.
      </p>
    </div>
  );
}
