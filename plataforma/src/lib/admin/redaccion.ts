// Borrador asistido con Claude a partir de una sugerencia (título + extracto + fuente).
// Es opcional: sin ANTHROPIC_API_KEY el botón no aparece. El resultado SIEMPRE se guarda como
// borrador marcado «asistido por IA»; el autor lo revisa, agrega su análisis y decide si publica.
// Solo trabaja con el extracto: no descarga ni reproduce la nota original.
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';

export const MODELO_REDACCION = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';

export function redaccionDisponible(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

const Borrador = z.object({
  titulo: z.string().describe('Título propio en español, informativo, sin clickbait, de hasta 110 caracteres.'),
  bajada: z.string().describe('Una oración que resume la noticia, de hasta 220 caracteres.'),
  cuerpo: z.string().describe('Cuerpo en Markdown, sin título principal.'),
  etiquetas: z.array(z.string()).describe('Entre 2 y 5 etiquetas breves.'),
});

export type BorradorIA = z.infer<typeof Borrador>;

const INSTRUCCIONES = `Preparás borradores para la sección «Novedades IA» del sitio personal de Ezequiel Brunner, estudiante de Abogacía y gerente de operaciones gastronómicas en Mar del Plata, que escribe sobre inteligencia artificial, derecho y gestión.

Reglas:
- Escribí en español rioplatense neutro, registro periodístico sobrio. Sin emojis, sin exclamaciones, sin frases motivacionales.
- Usá solo la información del extracto que te paso. No agregues datos, cifras, fechas, nombres ni citas que no estén ahí. Si algo importante no está claro, no lo completes: dejalo señalado como pendiente.
- No copies frases textuales largas del extracto: reformulá.
- Estructura del cuerpo: dos o tres párrafos breves que expliquen qué pasó y por qué importa; después una sección «## Para completar antes de publicar» con dos o tres preguntas concretas para que el autor agregue su propio análisis (por ejemplo, impacto jurídico en Argentina o en la gestión de empresas).
- No firmes el texto ni hables en nombre del autor.`;

export async function redactarBorrador(s: { titulo: string; extracto: string | null; fuente: string; url: string }): Promise<{ ok: true; borrador: BorradorIA } | { ok: false; motivo: string }> {
  if (!redaccionDisponible()) return { ok: false, motivo: 'Falta configurar ANTHROPIC_API_KEY.' };
  // En Netlify una función del servidor tiene 60 s: se corta antes para poder avisar con claridad.
  const cliente = new Anthropic({ timeout: 50_000, maxRetries: 0 });
  try {
    // fallbacks «default»: si el modelo declina por política, el servidor reintenta con el modelo de respaldo
    const respuesta = await cliente.beta.messages.parse({
      model: MODELO_REDACCION,
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: betaZodOutputFormat(Borrador) },
      system: INSTRUCCIONES,
      messages: [
        {
          role: 'user',
          content: `Fuente: ${s.fuente}\nEnlace: ${s.url}\nTítulo original: ${s.titulo}\nExtracto: ${s.extracto || '(la fuente no publicó extracto)'}\n\nPreparame el borrador.`,
        },
      ],
    });
    if (respuesta.stop_reason === 'refusal') return { ok: false, motivo: 'El modelo no quiso redactar este tema. Escribí la nota a mano.' };
    if (respuesta.stop_reason === 'max_tokens') return { ok: false, motivo: 'La respuesta quedó cortada. Probá de nuevo.' };
    const borrador = respuesta.parsed_output;
    if (!borrador) return { ok: false, motivo: 'La respuesta no tuvo el formato esperado. Probá de nuevo.' };
    return { ok: true, borrador };
  } catch (e) {
    console.error('[redacción]', e);
    if (e instanceof Anthropic.APIConnectionTimeoutError) return { ok: false, motivo: 'El borrador tardó demasiado. Probá de nuevo en un momento.' };
    if (e instanceof Anthropic.RateLimitError || e instanceof Anthropic.InternalServerError) return { ok: false, motivo: 'El servicio de IA está ocupado. Probá de nuevo en un momento.' };
    return { ok: false, motivo: 'No se pudo conectar con el servicio de IA. Revisá la clave y el saldo de la cuenta.' };
  }
}
