// Íconos mínimos de línea (heredan el color del texto).

export function FlechaExterna({ className = 'icono' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M5 11 11 5M6.25 5H11v4.75" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FlechaDerecha({ className = 'icono' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M2.75 8h10M9 4.25 12.75 8 9 11.75" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Texto para lectores de pantalla en enlaces que abren otra pestaña. */
export function OtraPestania() {
  return <span className="sr">(se abre en otra pestaña)</span>;
}
