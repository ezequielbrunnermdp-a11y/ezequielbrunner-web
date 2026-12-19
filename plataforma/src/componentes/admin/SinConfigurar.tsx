// Pantalla honesta para cuando el panel todavía no tiene base de datos: no simula nada.
export default function SinConfigurar() {
  return (
    <main className="acceso">
      <div className="acceso__caja acceso__caja--ancha">
        <p className="acceso__rotulo">Panel · configuración pendiente</p>
        <h1>El panel está listo, falta conectarlo a la base de datos.</h1>
        <p>
          Mientras tanto el sitio funciona con el contenido verificado que está en el repositorio. Para cargar y editar notas, fotos y PDF desde acá hay que completar
          tres pasos, que están explicados en <code>plataforma/docs/SUPABASE.md</code>:
        </p>
        <ol>
          <li>
            Crear un proyecto gratuito en Supabase y ejecutar los archivos <code>supabase/migraciones/0001_plataforma.sql</code> y <code>0002_contenido_inicial.sql</code>.
          </li>
          <li>
            Agregar tu correo a la tabla <code>administradores</code> y crear tu usuario en Authentication.
          </li>
          <li>
            Cargar en Netlify las variables <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> y <code>SUPABASE_SERVICE_ROLE_KEY</code>, y volver a publicar.
          </li>
        </ol>
        <p className="acceso__nota">Nada de lo que ves en el panel funciona sin esos datos: no hay contenido de prueba ni botones simulados.</p>
      </div>
    </main>
  );
}
