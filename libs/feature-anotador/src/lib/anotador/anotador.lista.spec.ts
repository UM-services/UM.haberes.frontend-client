import { describe, expect, it } from 'vitest';

import { agruparHistoricoAnterior, estadoDeAnotacion, etiquetaEstado, filtrarAnotaciones } from './anotador.lista';
import { AnotadorRow } from './anotador.models';

function fila(parcial: Partial<AnotadorRow>): AnotadorRow {
  return {
    anotadorId: 1,
    legajoId: 1234,
    anho: 2026,
    mes: 11,
    facultadId: 2,
    anotacion: 'Solicita licencia',
    visado: 0,
    ipVisado: '',
    user: 'Secretaría',
    respuesta: null,
    autorizado: 0,
    rechazado: 0,
    rectorado: 0,
    transferido: 0,
    ...parcial
  };
}

describe('estadoDeAnotacion', () => {
  it('trata los flags en cero como pendiente', () => {
    expect(estadoDeAnotacion(fila({}))).toBe('pendiente');
  });

  it('prioriza autorizado sobre rechazado', () => {
    expect(estadoDeAnotacion(fila({ autorizado: 1 }))).toBe('autorizada');
    expect(estadoDeAnotacion(fila({ rechazado: 1 }))).toBe('rechazada');
  });

  it('usa la etiqueta femenina de la novedad', () => {
    expect(etiquetaEstado('autorizada')).toBe('Autorizada');
    expect(etiquetaEstado('rechazada')).toBe('Rechazada');
    expect(etiquetaEstado('pendiente')).toBe('Pendiente');
  });
});

describe('filtrarAnotaciones', () => {
  const filas = [
    fila({ anotadorId: 1, legajoId: 111, anotacion: 'Licencia por estudio', facultad: { facultadId: 2, reducido: 'Ing' } }),
    fila({
      anotadorId: 2,
      legajoId: 222,
      anotacion: 'Cambio de dedicación',
      facultad: { facultadId: 3, reducido: 'Der' },
      persona: { legajoId: 222, apellido: 'Gómez', nombre: 'Ana', apellidoNombre: 'Gómez, Ana' }
    })
  ];

  it('devuelve todo sin término', () => {
    expect(filtrarAnotaciones(filas, '   ')).toHaveLength(2);
  });

  it('filtra por palabras del texto de la novedad', () => {
    const resultado = filtrarAnotaciones(filas, 'licencia estudio');
    expect(resultado.map((f) => f.anotadorId)).toEqual([1]);
  });

  it('filtra por apellido y por legajo', () => {
    expect(filtrarAnotaciones(filas, 'gomez').map((f) => f.anotadorId)).toEqual([2]);
    expect(filtrarAnotaciones(filas, '111').map((f) => f.anotadorId)).toEqual([1]);
  });

  it('filtra por facultad', () => {
    expect(filtrarAnotaciones(filas, 'der').map((f) => f.anotadorId)).toEqual([2]);
  });

  it('exige todas las palabras (AND)', () => {
    expect(filtrarAnotaciones(filas, 'licencia gomez')).toHaveLength(0);
  });
});

describe('agruparHistoricoAnterior', () => {
  it('excluye el período en revisión y agrupa por mes/año', () => {
    const historial = [
      fila({ anotadorId: 3, anho: 2026, mes: 11 }),
      fila({ anotadorId: 2, anho: 2026, mes: 10 }),
      fila({ anotadorId: 1, anho: 2026, mes: 10 }),
      fila({ anotadorId: 0, anho: 2025, mes: 12 })
    ];

    const grupos = agruparHistoricoAnterior(historial, 2026, 11);

    expect(grupos.map((g) => g.etiqueta)).toEqual(['10/2026', '12/2025']);
    expect(grupos[0].items.map((i) => i.anotadorId)).toEqual([2, 1]);
  });

  it('no devuelve grupos cuando todo es del período en revisión', () => {
    expect(agruparHistoricoAnterior([fila({})], 2026, 11)).toEqual([]);
  });
});
