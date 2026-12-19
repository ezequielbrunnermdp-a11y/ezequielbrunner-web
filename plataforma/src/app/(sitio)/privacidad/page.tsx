import type { Metadata } from 'next';
import { obtenerPerfil } from '@/lib/contenido';

export const metadata: Metadata = {
  title: 'Política de privacidad',
  description: 'Qué datos recoge el sitio de Ezequiel Brunner y para qué se usan.',
  alternates: { canonical: '/privacidad' },
};

export default async function Privacidad() {
  const perfil = await obtenerPerfil();
  return (
    <>
      <article className="privacidad ancho">
        <p className="rotulo">Legal</p>
        <h1 style={{ marginTop: 16 }}>Política de privacidad</h1>
        <h2>Qué datos se recogen</h2>
        <p>
          Para saber qué se lee, el sitio cuenta visitas por página: la dirección visitada, el dominio del sitio de procedencia, el país aproximado y el tipo de dispositivo. No se usan cookies de seguimiento ni se guarda la dirección IP. Si tu navegador pide «No rastrear» o tiene activado el control global de privacidad, la visita no se cuenta.
        </p>
        <h2>Para qué se usan</h2>
        <p>Solo para estadísticas internas del sitio. No se venden ni se ceden a terceros.</p>
        <h2>Dónde se guardan</h2>
        <p>En la base de datos del sitio (Supabase). El sitio se sirve desde Netlify.</p>
        <h2>Enlaces externos</h2>
        <p>Las notas enlazan a sus fuentes originales; cada sitio tiene su propia política.</p>
        <h2>Contacto</h2>
        <p>Por cualquier consulta sobre tus datos: {perfil.enlaces.email}.</p>
      </article>
      <div style={{ height: 'clamp(64px,8vw,120px)' }} />
    </>
  );
}
