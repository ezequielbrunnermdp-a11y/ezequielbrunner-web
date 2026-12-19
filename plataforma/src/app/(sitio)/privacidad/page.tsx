import type { Metadata } from 'next';
import { obtenerPerfil } from '@/lib/contenido';
import VistaPrivacidad from '@/vistas/VistaPrivacidad';

export const metadata: Metadata = { title: 'Privacidad', alternates: { canonical: '/privacidad' } };

export default async function PaginaPrivacidad() {
  const perfil = await obtenerPerfil();
  return <VistaPrivacidad email={perfil.enlaces.email} />;
}
