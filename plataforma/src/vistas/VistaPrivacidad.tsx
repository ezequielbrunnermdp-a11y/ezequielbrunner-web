export default function VistaPrivacidad({ email }: { email: string }) {
  return (
    <div className="pagina" data-tema="papel">
      <div className="contenedor simple">
        <p className="rotulo">Información</p>
        <h1 className="titular" style={{ marginTop: 16 }}>
          Privacidad
        </h1>
        <div className="prosa">
          <p>Este sitio no usa cookies de publicidad ni herramientas de seguimiento de terceros.</p>
          <p>
            Para saber qué páginas se leen se guarda un registro anónimo de cada visita: la página, el sitio desde el que se llegó (solo su dominio), el país aproximado y el tipo de dispositivo. No se guardan direcciones IP ni identificadores personales.
          </p>
          <p>
            Los videos de YouTube o Vimeo se cargan solo cuando se toca «Reproducir»; a partir de ese momento rigen las políticas de esos servicios. Los botones para compartir son enlaces directos: no cargan nada de las redes hasta que se usan.
          </p>
          <p>
            Por cualquier consulta, escribí a <a href={`mailto:${email}`}>{email}</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
