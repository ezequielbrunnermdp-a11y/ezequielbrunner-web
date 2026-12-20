// Biografía: textos de «Sobre mí», datos, enlaces y retrato; debajo, cronología y proyectos.
import type { Metadata } from 'next';
import { guardarPerfil } from '@/app/admin/acciones';
import CampoArchivo from '@/componentes/admin/CampoArchivo';
import { Area, Campo, Grupo } from '@/componentes/admin/Campos';
import EditorColeccion from '@/componentes/admin/EditorColeccion';
import { Enviar, Formulario } from '@/componentes/admin/Formulario';
import { COLECCIONES } from '@/lib/admin/colecciones';
import { exigirAdmin } from '@/lib/admin/sesion';
import { obtenerPerfil } from '@/lib/contenido';
import type { Perfil } from '@/lib/tipos';

export const metadata: Metadata = { title: 'Biografía' };

export default async function Biografia() {
  const { db } = await exigirAdmin();
  const [{ data: fila }, base, { data: hitos }, { data: proyectos }] = await Promise.all([
    db.from('perfil').select('datos').eq('id', 1).maybeSingle(),
    obtenerPerfil(),
    db.from('trayectoria').select('*').order('orden'),
    db.from('proyectos').select('*').order('orden'),
  ]);
  const p: Perfil = { ...base, ...((fila?.datos as Partial<Perfil> | null) ?? {}) };

  return (
    <div>
      <header className="pagina-panel__cabeza">
        <div>
          <p className="pagina-panel__rotulo">Sobre mí</p>
          <h1>Biografía</h1>
        </div>
      </header>
      <p className="pagina-panel__intro">Todo lo que se escribe acá aparece en el sitio. Solo información real y comprobable: estudios en curso como «en curso», sin títulos que todavía no tenés.</p>

      <Formulario accion={guardarPerfil} className="formulario">
        <Grupo titulo="Presentación">
          <Campo nombre="nombre" etiqueta="Nombre" valor={p.nombre} requerido ancho="medio" />
          <Campo nombre="nombreCompleto" etiqueta="Nombre completo" valor={p.nombreCompleto} requerido ancho="medio" />
          <Campo nombre="rol" etiqueta="Ocupación actual" valor={p.rol} requerido ayuda="Por ejemplo: Gerente de operaciones gastronómicas." />
          <Campo nombre="estudios" etiqueta="Estudios" valor={p.estudios} requerido ayuda="Por ejemplo: Estudiante de Abogacía · Universidad Kennedy." />
          <Campo nombre="frase" etiqueta="Frase de la portada" valor={p.frase} requerido />
          <Area nombre="descripcionCorta" etiqueta="Descripción corta" valor={p.descripcionCorta} filas={2} requerido ayuda="Se usa en buscadores y al compartir el sitio." />
          <Area nombre="areas" etiqueta="Áreas de trabajo" valor={p.areas.join('\n')} filas={7} ayuda="Una por línea." />
        </Grupo>

        <Grupo titulo="Biografía">
          <Area nombre="bio" etiqueta="Texto" valor={p.bio.join('\n\n')} filas={14} ayuda="Separá los párrafos con una línea en blanco. El primero se muestra también en el inicio." />
          <Area nombre="datos" etiqueta="Datos" valor={p.datos.map((d) => `${d.k}: ${d.v}`).join('\n')} filas={5} ayuda="Una línea por dato, con la forma «Clave: valor»." />
          <Area nombre="aclaracion" etiqueta="Aclaración" valor={p.aclaracion} filas={2} ayuda="Se muestra en el pie y en Derecho." />
        </Grupo>

        <Grupo titulo="Lugar y contacto">
          <Campo nombre="ubicacion" etiqueta="Ubicación" valor={p.ubicacion} requerido ancho="medio" />
          <Campo nombre="coordenadas" etiqueta="Coordenadas" valor={p.coordenadas} ancho="medio" />
          <Campo nombre="email" etiqueta="Correo público" tipo="email" modoTeclado="email" valor={p.enlaces.email} ancho="medio" />
          <Campo nombre="linkedin" etiqueta="LinkedIn" tipo="url" modoTeclado="url" valor={p.enlaces.linkedin} ancho="medio" />
          <Campo nombre="aboutme" etiqueta="about.me" tipo="url" modoTeclado="url" valor={p.enlaces.aboutme} ancho="medio" />
          <Campo nombre="instagram" etiqueta="Instagram" tipo="url" modoTeclado="url" valor={p.enlaces.instagram} ancho="medio" ayuda="Vacío: no se muestra." />
        </Grupo>

        <Grupo titulo="Retrato">
          <CampoArchivo nombre="retrato" etiqueta="Foto profesional" valor={p.fotos.retrato} bucket="medios" ayuda="Vertical, buena luz, fondo neutro. El sitio la muestra en blanco y negro." />
        </Grupo>

        <div className="acciones acciones--fijas">
          <Enviar>Guardar biografía</Enviar>
        </div>
      </Formulario>

      <EditorColeccion c={COLECCIONES.trayectoria} filas={hitos ?? []} />
      <EditorColeccion c={COLECCIONES.proyectos} filas={proyectos ?? []} />
    </div>
  );
}
