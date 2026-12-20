import { describe, expect, it } from 'vitest';
import { comoObjetos, leerCsv, normalizar } from '@/lib/csv';
import { fechaCorta, fechaIso, fechaLarga, leerFecha, mesAnio } from '@/lib/fechas';
import { filaANoticia, filaAVacante, identificarEstablecimiento, limpiarEnlace, ordenarNoticias } from '@/lib/planilla';
import { enlacePostulacion } from '@/lib/postulacion';
import { extraerImagen } from '@/lib/imagen-noticia';
import { establecimientos, obrasDerecho, perfil, publicaciones, trabajosPropios } from '@/lib/contenido';

describe('CSV', () => {
  it('lee comillas, comas y saltos de línea dentro de un campo', () => {
    const csv = 'Título,Enlace\r\n"Hola, mundo","https://a.com/x"\r\n"Dice ""sí""\ny más",https://b.com\r\n';
    expect(leerCsv(csv)).toEqual([
      ['Título', 'Enlace'],
      ['Hola, mundo', 'https://a.com/x'],
      ['Dice "sí"\ny más', 'https://b.com'],
    ]);
  });

  it('usa el encabezado normalizado y saltea filas vacías', () => {
    const filas = comoObjetos(leerCsv('Fecha,Título,Imagen (opcional)\n20/12/2026,Algo,\n,,\n'));
    expect(filas).toEqual([{ fecha: '20/12/2026', titulo: 'Algo', imagen: '' }]);
  });

  it('normaliza tildes, mayúsculas y aclaraciones entre paréntesis', () => {
    expect(normalizar('  Descripción (opcional) ')).toBe('descripcion');
  });
});

describe('fechas', () => {
  it('entiende el formato argentino, el ISO y los números de serie', () => {
    expect(leerFecha('20/12/2026')).toBe('2026-12-20');
    expect(leerFecha('3/7/26')).toBe('2026-07-03');
    expect(leerFecha('2026-12-20')).toBe('2026-12-20');
    expect(leerFecha('2026-12-20T10:00:00')).toBe('2026-12-20');
    expect(leerFecha('46376')).toBe('2026-12-20');
  });

  it('rechaza fechas imposibles o vacías', () => {
    expect(leerFecha('31/02/2026')).toBeNull();
    expect(leerFecha('hoy')).toBeNull();
    expect(leerFecha('')).toBeNull();
  });

  it('formatea en castellano', () => {
    expect(fechaLarga('2026-02-26')).toBe('26 de febrero de 2026');
    expect(fechaLarga('2026-04')).toBe('abril de 2026');
    expect(fechaCorta('2026-12-20')).toBe('20 dic 2026');
    expect(fechaCorta(null)).toBe('s. f.');
    expect(mesAnio('2026-12')).toBe('Diciembre de 2026');
    expect(fechaIso('2024')).toBe('2024-01-01');
  });
});

describe('Actualidad desde la planilla', () => {
  const fila = { fecha: '20/12/2026', titulo: 'Una noticia', medio: 'Infobae', enlace: 'http://www.infobae.com/nota', imagen: '', tema: 'Justicia', publicar: 'Sí' };

  it('arma la noticia y pasa los enlaces a https', () => {
    expect(filaANoticia(fila)).toMatchObject({ fecha: '2026-12-20', titulo: 'Una noticia', medio: 'Infobae', url: 'https://www.infobae.com/nota', imagen: null, tema: 'Justicia' });
  });

  it('oculta las filas marcadas «No» y descarta las incompletas', () => {
    expect(filaANoticia({ ...fila, publicar: 'No' })).toBeNull();
    expect(filaANoticia({ ...fila, enlace: 'infobae' })).toBeNull();
    expect(filaANoticia({ ...fila, fecha: '' })).toBeNull();
    expect(filaANoticia({ ...fila, titulo: '' })).toBeNull();
  });

  it('sin «Publicar» la muestra y sin medio usa el dominio', () => {
    expect(filaANoticia({ ...fila, publicar: '', medio: '' })?.medio).toBe('infobae.com');
  });

  it('ordena de la más nueva a la más vieja y quita enlaces repetidos', () => {
    const a = filaANoticia({ ...fila, fecha: '01/12/2026', enlace: 'https://a.com/1' })!;
    const b = filaANoticia({ ...fila, fecha: '15/12/2026', enlace: 'https://a.com/2' })!;
    expect(ordenarNoticias([a, b, a]).map((n) => n.url)).toEqual(['https://a.com/2', 'https://a.com/1']);
  });

  it('solo acepta enlaces web completos', () => {
    expect(limpiarEnlace('javascript:alert(1)')).toBeNull();
    expect(limpiarEnlace('https://ok.com/a b')).toBeNull();
    expect(limpiarEnlace(' https://ok.com/a ')).toBe('https://ok.com/a');
  });
});

describe('Vacantes desde la planilla', () => {
  it('reconoce cada establecimiento aunque esté escrito distinto', () => {
    expect(identificarEstablecimiento('Puerto de Palos – Casino Central')).toBe('puerto-de-palos-casino');
    expect(identificarEstablecimiento('puerto de palos - puerto de mar del plata')).toBe('puerto-de-palos-puerto');
    expect(identificarEstablecimiento('El Condor')).toBe('el-condor');
    expect(identificarEstablecimiento('BENDU ARENA (barras)')).toBe('bendu-arena');
    expect(identificarEstablecimiento('Otro lugar')).toBeNull();
  });

  it('publica las activas y oculta las pausadas o cerradas', () => {
    const base = { establecimiento: 'El Cóndor Coffee Shop', puesto: 'Barista', descripcion: 'Turno mañana', jornada: 'Completa', fecha: '18/12/2026' };
    expect(filaAVacante({ ...base, estado: 'Activa' })).toMatchObject({ establecimiento: 'el-condor', puesto: 'Barista', fecha: '2026-12-18' });
    expect(filaAVacante({ ...base, estado: '' })).not.toBeNull();
    expect(filaAVacante({ ...base, estado: 'Pausada' })).toBeNull();
    expect(filaAVacante({ ...base, estado: 'Cerrada' })).toBeNull();
    expect(filaAVacante({ ...base, puesto: '' })).toBeNull();
  });
});

describe('postulación por correo', () => {
  it('arma el asunto con puesto y establecimiento', () => {
    const enlace = enlacePostulacion('El Cóndor Coffee Shop', 'Barista');
    expect(enlace.startsWith('mailto:rrhhmdpgastronomia@gmail.com?subject=')).toBe(true);
    const asunto = decodeURIComponent(enlace.split('subject=')[1].split('&')[0]);
    expect(asunto).toBe('Postulación · Barista · El Cóndor Coffee Shop');
    expect(decodeURIComponent(enlace)).toContain('Adjunto mi CV.');
  });

  it('sin puesto, deja el CV para próximas búsquedas', () => {
    const asunto = decodeURIComponent(enlacePostulacion('Bendu Arena – Sector de barras').split('subject=')[1].split('&')[0]);
    expect(asunto).toBe('CV para futuras búsquedas · Bendu Arena – Sector de barras');
  });
});

describe('imagen de una noticia', () => {
  it('toma og:image en cualquier orden de atributos y la vuelve absoluta', () => {
    expect(extraerImagen('<head><meta content="/img/a.jpg" property="og:image"></head>', 'https://medio.com/nota')).toBe('https://medio.com/img/a.jpg');
    expect(extraerImagen('<meta name="twitter:image" content="http://cdn.medio.com/b.jpg?x=1&amp;y=2">', 'https://medio.com')).toBe(
      'https://cdn.medio.com/b.jpg?x=1&y=2',
    );
    expect(extraerImagen('<meta property="og:title" content="Hola">', 'https://medio.com')).toBeNull();
  });
});

describe('contenido', () => {
  it('no repite publicaciones ni enlaces', () => {
    const urls = publicaciones.map((p) => p.url);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it('separa trabajos propios, prensa y citas', () => {
    expect(trabajosPropios.every((p) => p.tipo !== 'prensa' && p.tipo !== 'cita')).toBe(true);
    expect(obrasDerecho.some((p) => p.tipo === 'cita')).toBe(true);
  });

  it('lo presenta como estudiante, nunca como abogado', () => {
    const { aclaracion, ...resto } = perfil;
    const texto = JSON.stringify(resto).toLowerCase();
    expect(texto).not.toMatch(/\babogad[oa]\b|\bdr\.|\bletrado/);
    expect(texto).toContain('estudiante de abogacía');
    expect(aclaracion).toMatch(/no ejerce como abogado/);
  });

  it('tiene los cuatro establecimientos del portal de empleo', () => {
    expect(establecimientos.map((e) => e.id)).toEqual(['puerto-de-palos-casino', 'puerto-de-palos-puerto', 'el-condor', 'bendu-arena']);
  });
});
