// Markdown de los artículos propios. El HTML crudo se escapa: el panel no puede
// inyectar scripts en el sitio aunque alguien lo intente.
import { Marked } from 'marked';
import { escapar } from './formato';

const marked = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    html({ text }) {
      return escapar(text);
    },
    link({ href, title, tokens }) {
      const texto = this.parser.parseInline(tokens);
      const seguro = /^(https?:|mailto:|\/|#)/i.test(href) ? href : '#';
      const externo = /^https?:/i.test(seguro) ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${escapar(seguro)}"${title ? ` title="${escapar(title)}"` : ''}${externo}>${texto}</a>`;
    },
    image({ href, title, text }) {
      const seguro = /^(https?:|\/)/i.test(href) ? href : '';
      if (!seguro) return '';
      return `<figure><img src="${escapar(seguro)}" alt="${escapar(text)}" loading="lazy">${title ? `<figcaption>${escapar(title)}</figcaption>` : ''}</figure>`;
    },
  },
});

export function markdownAHtml(md: string): string {
  return marked.parse(md ?? '', { async: false }) as string;
}

/** Texto plano (para descripciones y tiempo de lectura). */
export function textoPlano(md: string): string {
  return (md ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
