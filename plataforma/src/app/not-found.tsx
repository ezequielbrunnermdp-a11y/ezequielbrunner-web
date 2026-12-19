import Link from 'next/link';

// 404 fuera de la parte pública (por ejemplo, en el panel).
export default function NoEncontradaRaiz() {
  return (
    <main className="no-encontrada ancho">
      <p className="rotulo">Error 404</p>
      <h1>Sin página</h1>
      <p style={{ color: 'var(--plata)' }}>La dirección no existe.</p>
      <p>
        <Link className="boton lleno" href="/">
          Ir al inicio
        </Link>
      </p>
    </main>
  );
}
