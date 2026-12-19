import Link from 'next/link';

export default function NoEncontrada() {
  return (
    <section className="no-encontrada ancho">
      <p className="rotulo">Error 404</p>
      <h1>Sin página</h1>
      <p style={{ color: 'var(--plata)', maxWidth: '30em' }}>La dirección no existe o la nota ya no está publicada.</p>
      <p style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Link className="boton lleno" href="/">
          Ir al inicio
        </Link>
        <Link className="boton" href="/publicaciones">
          Ver publicaciones
        </Link>
      </p>
    </section>
  );
}
