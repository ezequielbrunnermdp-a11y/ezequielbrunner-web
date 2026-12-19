import { describe, expect, it } from 'vitest';
import { aLocalArgentina, desdeLocalArgentina } from '@/lib/admin/fechas';
import { claveFecha, fechaCorta, fechaLarga, haceCuanto, hoyEnArgentina, minutosLectura, normalizarBusqueda, slugify } from '@/lib/formato';

describe('fechas del panel (hora de Argentina, UTC−3)', () => {
  it('lo que se elige en el panel se guarda con la zona correcta', () => {
    expect(desdeLocalArgentina('2026-12-19T09:30')).toBe('2026-12-19T12:30:00.000Z');
    expect(desdeLocalArgentina('2026-12-19T22:15:30')).toBe('2026-12-20T01:15:30.000Z');
  });
  it('vacío o mal escrito no se convierte en una fecha', () => {
    expect(desdeLocalArgentina('')).toBeNull();
    expect(desdeLocalArgentina(null)).toBeNull();
    expect(desdeLocalArgentina('19/12/2026 09:30')).toBeNull();
    expect(desdeLocalArgentina('2026-13-45T99:99')).toBeNull();
  });
  it('ida y vuelta: lo guardado se muestra igual que como se escribió', () => {
    for (const local of ['2026-01-01T00:00', '2026-12-19T09:30', '2025-08-23T12:00']) {
      expect(aLocalArgentina(desdeLocalArgentina(local))).toBe(local);
    }
    expect(aLocalArgentina(null)).toBe('');
    expect(aLocalArgentina('no-es-fecha')).toBe('');
  });
});

describe('formato de fechas', () => {
  it('fechas completas e incompletas', () => {
    expect(fechaLarga('2026-02-26')).toBe('26 de febrero de 2026');
    expect(fechaLarga('2026-04')).toBe('abril de 2026');
    expect(fechaLarga('2024')).toBe('2024');
    expect(fechaLarga(null)).toBe('');
    expect(fechaCorta('2025-09-07')).toBe('7 sept 2025');
  });
  it('las fechas incompletas se ordenan al final de su año o mes', () => {
    const orden = ['2025', '2025-03', '2025-03-10', '2024-12-31'].sort((a, b) => claveFecha(b).localeCompare(claveFecha(a)));
    expect(orden).toEqual(['2025', '2025-03', '2025-03-10', '2024-12-31']);
  });
  it('el día de hoy es el de Argentina aunque el servidor esté en UTC', () => {
    // 2 de la mañana UTC del 20 = 23 h del 19 en Argentina
    expect(hoyEnArgentina(new Date('2026-12-20T02:00:00Z'))).toBe('Sábado 19 de diciembre de 2026');
  });
  it('hace cuánto', () => {
    const ahora = new Date('2026-12-19T15:00:00Z');
    expect(haceCuanto('2026-12-19T14:59:40Z', ahora)).toBe('recién');
    expect(haceCuanto('2026-12-19T14:20:00Z', ahora)).toBe('hace 40 min');
    expect(haceCuanto('2026-12-19T12:00:00Z', ahora)).toBe('hace 3 h');
    expect(haceCuanto('2026-12-18T10:00:00Z', ahora)).toBe('ayer');
    expect(haceCuanto('2026-12-10T10:00:00Z', ahora)).toBe('10 dic');
  });
});

describe('textos', () => {
  it('direcciones legibles', () => {
    expect(slugify('Inteligencia Artificial en la Justicia: del piloto automático')).toBe('inteligencia-artificial-en-la-justicia-del-piloto-automatico');
    expect(slugify('¿Qué pasó con la IA? — Año 2026', 4)).toBe('que-paso-con-la');
    expect(slugify('***')).toBe('');
  });
  it('la búsqueda no distingue tildes ni mayúsculas', () => {
    expect(normalizarBusqueda('  Regulación   ALGORÍTMICA ')).toBe('regulacion algoritmica');
  });
  it('minutos de lectura (mínimo uno)', () => {
    expect(minutosLectura('')).toBe(1);
    expect(minutosLectura('palabra '.repeat(1100))).toBe(5);
  });
});
