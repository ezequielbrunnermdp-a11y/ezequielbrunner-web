'use client';
// Navegación del panel: columna a la izquierda en computadora, barra inferior en el celular.
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const SECCIONES = [
  { ruta: '/admin', nombre: 'Inicio', corto: 'Inicio' },
  { ruta: '/admin/novedades', nombre: 'Novedades IA', corto: 'Notas' },
  { ruta: '/admin/sugerencias', nombre: 'Sugerencias', corto: 'Fuentes' },
  { ruta: '/admin/biografia', nombre: 'Biografía', corto: 'Biografía' },
  { ruta: '/admin/publicaciones', nombre: 'Publicaciones', corto: 'Obras' },
  { ruta: '/admin/menciones', nombre: 'Menciones y prensa', corto: 'Prensa' },
  { ruta: '/admin/categorias', nombre: 'Categorías', corto: 'Categorías' },
  { ruta: '/admin/cuenta', nombre: 'Cuenta', corto: 'Cuenta' },
];

export default function NavegacionPanel() {
  const ruta = usePathname() ?? '/admin';
  const activa = (r: string) => (r === '/admin' ? ruta === '/admin' : ruta === r || ruta.startsWith(`${r}/`));
  return (
    <nav className="panel__nav" aria-label="Secciones del panel">
      <ul role="list">
        {SECCIONES.map((s) => (
          <li key={s.ruta}>
            <Link href={s.ruta} aria-current={activa(s.ruta) ? 'page' : undefined}>
              <span className="panel__nav-largo">{s.nombre}</span>
              <span className="panel__nav-corto">{s.corto}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
