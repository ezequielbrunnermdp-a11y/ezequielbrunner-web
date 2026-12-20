'use client';
// Botón de borrar con confirmación: borrar no se puede deshacer.
export default function BotonEliminar({ pregunta, children = 'Eliminar' }: { pregunta: string; children?: string }) {
  return (
    <button
      type="submit"
      className="btn btn--peligro"
      onClick={(e) => {
        if (!window.confirm(pregunta)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
