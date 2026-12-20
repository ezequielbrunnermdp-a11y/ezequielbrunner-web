import { describe, expect, it } from 'vitest';
import { markdownAHtml, textoPlano } from '@/lib/markdown';

describe('Markdown de las notas: seguridad', () => {
  it('escapa el HTML escrito a mano (no se pueden inyectar scripts)', () => {
    const html = markdownAHtml('Hola <script>alert(1)</script> <img src=x onerror=alert(1)>');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;script&gt;');
  });
  it('neutraliza enlaces javascript: y data:', () => {
    expect(markdownAHtml('[clic](javascript:alert(1))')).toContain('href="#"');
    expect(markdownAHtml('[clic](data:text/html,hola)')).toContain('href="#"');
  });
  it('los enlaces externos abren aparte y sin acceso a la página', () => {
    const html = markdownAHtml('[Fuente](https://ejemplo.com/nota)');
    expect(html).toContain('href="https://ejemplo.com/nota"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });
  it('los enlaces internos no abren otra pestaña', () => {
    expect(markdownAHtml('[Sobre mí](/sobre-mi)')).not.toContain('target=');
  });
  it('las fotos solo se aceptan desde https o el propio sitio, con texto alternativo escapado', () => {
    expect(markdownAHtml('![x](data:image/png;base64,AAAA)')).not.toContain('<img');
    const html = markdownAHtml('![Una "sala"](https://ejemplo.com/f.jpg "Foto: Ana")');
    expect(html).toContain('<figure><img src="https://ejemplo.com/f.jpg" alt="Una &quot;sala&quot;" loading="lazy"><figcaption>Foto: Ana</figcaption></figure>');
  });
});

describe('texto plano para descripciones y tiempo de lectura', () => {
  it('saca las marcas de Markdown', () => {
    const md = '## Un subtítulo\n\nUn **texto** con _cursiva_, `código` y un [enlace](https://ejemplo.com).\n\n> Una cita\n\n- uno\n- dos\n\n1. primero\n\n---\n\n![foto](https://ejemplo.com/f.jpg)';
    expect(textoPlano(md)).toBe('Un subtítulo Un texto con cursiva, código y un enlace. Una cita uno dos primero');
  });
  it('respeta los guiones y asteriscos que son parte del texto', () => {
    expect(textoPlano('El modelo de decision-making post-pandemia, 2026-12-19, 2 * 3')).toBe('El modelo de decision-making post-pandemia, 2026-12-19, 2 * 3');
  });
  it('quita énfasis anidado', () => {
    expect(textoPlano('***muy importante***')).toBe('muy importante');
  });
  it('tolera texto vacío', () => {
    expect(textoPlano('')).toBe('');
    expect(textoPlano(undefined as unknown as string)).toBe('');
  });
});
