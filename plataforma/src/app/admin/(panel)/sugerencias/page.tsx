// Bandeja de sugerencias: lo nuevo de las fuentes confiables, para decidir qué comentar.
// Nada de esto se publica solo.
import type { Metadata } from 'next';
import { buscarAhora, descartarSugerencia, escribirDesdeSugerencia, redactarConIA } from '@/app/admin/acciones';
import { Enviar, Formulario } from '@/componentes/admin/Formulario';
import { redaccionDisponible } from '@/lib/admin/redaccion';
import { exigirAdmin } from '@/lib/admin/sesion';
import { haceCuanto } from '@/lib/formato';

export const metadata: Metadata = { title: 'Sugerencias' };

export default async function Sugerencias({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { db } = await exigirAdmin();
  const { error } = await searchParams;
  const { data: lista } = await db
    .from('sugerencias')
    .select('id,fuente,titulo,url,extracto,publicada_en,creada_en')
    .eq('estado', 'nueva')
    .order('publicada_en', { ascending: false, nullsFirst: false })
    .limit(120);
  const conIA = redaccionDisponible();

  return (
    <div>
      <header className="pagina-panel__cabeza">
        <div>
          <p className="pagina-panel__rotulo">Novedades IA</p>
          <h1>Sugerencias</h1>
        </div>
        <Formulario accion={buscarAhora} className="buscar-ahora">
          <Enviar variante="linea">Buscar novedades ahora</Enviar>
        </Formulario>
      </header>
      <p className="pagina-panel__intro">
        Lo último de las fuentes que seguís (laboratorios, organismos y medios especializados). Se actualiza solo dos veces por día. Elegí qué comentar: la nota la escribís vos,
        con tu análisis y el enlace a la fuente.{' '}
        {conIA ? 'El borrador con IA resume solo el extracto y te deja preguntas para completar: revisalo siempre antes de publicar.' : null}
      </p>
      {error ? (
        <p className="aviso" data-tipo="error" role="alert">
          {error}
        </p>
      ) : null}

      {lista?.length ? (
        <ul className="sugerencias" role="list">
          {lista.map((s) => (
            <li key={s.id} className="sugerencia">
              <p className="sugerencia__meta">
                {s.fuente} · {s.publicada_en ? haceCuanto(s.publicada_en) : 'sin fecha'}
              </p>
              <h2 className="sugerencia__titulo">
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.titulo}
                </a>
              </h2>
              {s.extracto ? <p className="sugerencia__extracto">{s.extracto}</p> : null}
              <div className="sugerencia__acciones">
                <form action={escribirDesdeSugerencia}>
                  <input type="hidden" name="id" value={s.id} />
                  <button type="submit" className="btn btn--lleno">
                    Escribir nota
                  </button>
                </form>
                {conIA ? (
                  <form action={redactarConIA}>
                    <input type="hidden" name="id" value={s.id} />
                    <button type="submit" className="btn btn--linea">
                      Borrador con IA
                    </button>
                  </form>
                ) : null}
                <form action={descartarSugerencia}>
                  <input type="hidden" name="id" value={s.id} />
                  <button type="submit" className="btn btn--texto">
                    Descartar
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="vacio-panel">No hay sugerencias nuevas. Probá «Buscar novedades ahora».</p>
      )}
    </div>
  );
}
