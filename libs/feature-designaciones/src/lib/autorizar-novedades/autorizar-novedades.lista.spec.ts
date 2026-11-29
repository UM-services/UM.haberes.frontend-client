import { describe, expect, it } from 'vitest';

import {
  buscarCargoActual,
  desarraigoTexto,
  describirEfecto,
  formatearHoras,
  novedadesDelGrupo
} from './autorizar-novedades.lista';
import { CursoCargoActual, NovedadCurso } from './autorizar-novedades.models';

function novedad(parcial: Partial<NovedadCurso>): NovedadCurso {
  return {
    cursoCargoNovedadId: 1,
    cursoId: 10,
    anho: 2026,
    mes: 11,
    cargoTipoId: 5,
    legajoId: 1234,
    horasSemanales: 12,
    horasTotales: 48,
    desarraigo: 0,
    alta: 0,
    baja: 0,
    cambio: 0,
    solicitud: 'Solicitud',
    autorizado: 0,
    rechazado: 0,
    respuesta: null,
    ...parcial
  };
}

function cargo(parcial: Partial<CursoCargoActual>): CursoCargoActual {
  return {
    cursoCargoId: 1,
    cursoId: 10,
    anho: 2026,
    mes: 11,
    cargoTipoId: 5,
    legajoId: 1234,
    horasSemanales: 10,
    horasTotales: 40,
    desarraigo: 0,
    ...parcial
  };
}

describe('novedadesDelGrupo', () => {
  const referencia = novedad({ cursoCargoNovedadId: 1 });

  it('incluye las pendientes del mismo legajo, curso y período', () => {
    const hermanas = novedadesDelGrupo(
      [
        referencia,
        novedad({ cursoCargoNovedadId: 2, cargoTipoId: 6, baja: 1 }),
        novedad({ cursoCargoNovedadId: 3, cursoId: 99 }),
        novedad({ cursoCargoNovedadId: 4, legajoId: 999 }),
        novedad({ cursoCargoNovedadId: 5, mes: 10 })
      ],
      referencia
    );

    expect(hermanas.map((n) => n.cursoCargoNovedadId)).toEqual([2]);
  });

  it('no repite una novedad que viene en dos padrones', () => {
    const duplicada = novedad({ cursoCargoNovedadId: 2, alta: 1, baja: 1 });
    const hermanas = novedadesDelGrupo([referencia, duplicada, { ...duplicada }], referencia);

    expect(hermanas).toHaveLength(1);
  });
});

describe('buscarCargoActual', () => {
  it('encuentra el cargo por legajo y cargo tipo', () => {
    const encontrado = buscarCargoActual(
      [cargo({ cursoCargoId: 7 }), cargo({ cursoCargoId: 8, legajoId: 5555 })],
      novedad({})
    );

    expect(encontrado?.cursoCargoId).toBe(7);
  });

  it('devuelve null cuando el cargo no existe', () => {
    expect(buscarCargoActual([], novedad({}))).toBeNull();
  });
});

describe('describirEfecto', () => {
  it('describe un alta sin cargo vigente como creación', () => {
    expect(describirEfecto(novedad({ alta: 1, horasSemanales: 12, desarraigo: 1 }), null)).toEqual([
      'Crea el cargo con 12 hs semanales, con desarraigo.'
    ]);
  });

  it('describe un alta sobre un cargo existente como ajuste', () => {
    const efectos = describirEfecto(novedad({ alta: 1, horasSemanales: 12 }), cargo({}));

    expect(efectos[0]).toBe(
      'El cargo ya existe (10 hs semanales, sin desarraigo): se ajusta a 12 hs semanales, sin desarraigo.'
    );
  });

  it('describe un cambio con el antes y el después', () => {
    const efectos = describirEfecto(novedad({ cambio: 1, horasSemanales: 8, desarraigo: 1 }), cargo({}));

    expect(efectos[0]).toBe(
      'Cambia el cargo de 10 hs semanales, sin desarraigo a 8 hs semanales, con desarraigo.'
    );
  });

  it('describe una baja del cargo vigente', () => {
    expect(describirEfecto(novedad({ baja: 1 }), cargo({}))).toEqual([
      'Elimina el cargo vigente (10 hs semanales, sin desarraigo).'
    ]);
  });

  it('advierte cuando un cambio no encuentra cargo vigente', () => {
    expect(describirEfecto(novedad({ cambio: 1 }), null)).toEqual([
      'Cambia el cargo a 12 hs semanales, sin desarraigo, pero no se encontró el cargo vigente.'
    ]);
  });
});

describe('formato de valores', () => {
  it('muestra horas y desarraigo', () => {
    expect(formatearHoras(10.5)).toBe('10.5 hs semanales');
    expect(formatearHoras(null)).toBe('sin horas');
    expect(desarraigoTexto(1)).toBe('con desarraigo');
    expect(desarraigoTexto(0)).toBe('sin desarraigo');
  });
});
