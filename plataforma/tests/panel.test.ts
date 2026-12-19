import { describe, expect, it } from 'vitest';
import { coleccion, filaDesdeFormulario } from '@/lib/admin/colecciones';
import { dispositivoDe, dominioDe } from '@/lib/visitas';

const formulario = (datos: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(datos)) f.set(k, v);
  return f;
};

describe('colecciones del panel', () => {
  it('solo acepta las colecciones conocidas (nadie puede escribir en otra tabla)', () => {
    expect(coleccion('publicaciones')?.tabla).toBe('publicaciones');
    expect(coleccion('administradores')).toBeNull();
    expect(coleccion('__proto__')).toBeNull();
    expect(coleccion('toString')).toBeNull();
  });

  const publicaciones = coleccion('publicaciones')!;

  it('una publicación válida', () => {
    const { fila, errores } = filaDesdeFormulario(
      publicaciones,
      formulario({
        titulo: '  Transparencia algorítmica  ',
        tipo: 'doctrina',
        medio: 'SAIJ',
        fecha: '2025-12',
        url: 'https://www.saij.gob.ar/x',
        etiquetas: 'IA, derecho,  , transparencia',
        visible: 'on',
      }),
    );
    expect(errores).toEqual({});
    expect(fila).toMatchObject({ titulo: 'Transparencia algorítmica', tipo: 'doctrina', fecha: '2025-12', etiquetas: ['IA', 'derecho', 'transparencia'], visible: true });
  });

  it('marca los campos obligatorios, las fechas y los enlaces mal escritos', () => {
    const { errores } = filaDesdeFormulario(publicaciones, formulario({ titulo: '', medio: 'SAIJ', fecha: '12/2025', url: 'javascript:alert(1)', tipo: 'inventado' }));
    expect(Object.keys(errores).sort()).toEqual(['fecha', 'tipo', 'titulo', 'url']);
  });

  it('respeta el largo máximo', () => {
    const { errores } = filaDesdeFormulario(publicaciones, formulario({ titulo: 'x'.repeat(301), medio: 'SAIJ', tipo: 'doctrina' }));
    expect(errores.titulo).toMatch(/Máximo 300/);
  });

  it('sin fecha se guarda como «sin fecha», no como texto vacío', () => {
    const { fila } = filaDesdeFormulario(publicaciones, formulario({ titulo: 'Algo', medio: 'SAIJ', tipo: 'doctrina', fecha: '' }));
    expect(fila.fecha).toBeNull();
  });

  it('casilla sin marcar = oculto', () => {
    const { fila } = filaDesdeFormulario(publicaciones, formulario({ titulo: 'Algo', medio: 'SAIJ', tipo: 'doctrina' }));
    expect(fila.visible).toBe(false);
  });

  it('las funciones de un proyecto van una por línea (las comas quedan dentro del texto)', () => {
    const proyectos = coleccion('proyectos')!;
    const { fila } = filaDesdeFormulario(
      proyectos,
      formulario({ nombre: 'Tablero', funciones: 'Ventas por hora, por día y por local\nAlertas de stock', tecnologia: 'Next.js, Supabase' }),
    );
    expect(fila.funciones).toEqual(['Ventas por hora, por día y por local', 'Alertas de stock']);
    expect(fila.tecnologia).toEqual(['Next.js', 'Supabase']);
  });
});

describe('visitas anónimas', () => {
  it('del sitio de procedencia solo queda el dominio', () => {
    expect(dominioDe('https://www.google.com/search?q=ezequiel+brunner')).toBe('google.com');
    expect(dominioDe('interno')).toBe('interno');
    expect(dominioDe('no es una dirección')).toBeNull();
    expect(dominioDe(42)).toBeNull();
  });
  it('tipo de dispositivo', () => {
    expect(dispositivoDe('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148')).toBe('celular');
    expect(dispositivoDe('Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)')).toBe('tableta');
    expect(dispositivoDe('Mozilla/5.0 (Linux; Android 15; Pixel 9) Mobile Safari/537.36')).toBe('celular');
    expect(dispositivoDe('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('computadora');
  });
});
