/** Datos estructurados para buscadores. Se escapa '<' para que el JSON no cierre el script. */
export default function JsonLd({ datos }: { datos: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, '\\u003c') }} />;
}
