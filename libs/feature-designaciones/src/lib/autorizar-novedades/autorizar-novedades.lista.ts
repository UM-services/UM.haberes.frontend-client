import { CursoCargoActual, NovedadCurso } from './autorizar-novedades.models';

/** Quita novedades repetidas por id (una novedad con alta y baja aparece en dos padrones). */
export function deduplicar(novedades: NovedadCurso[]): NovedadCurso[] {
  const vistas = new Set<number>();
  return novedades.filter((novedad) => {
    if (vistas.has(novedad.cursoCargoNovedadId)) {
      return false;
    }
    vistas.add(novedad.cursoCargoNovedadId);
    return true;
  });
}

/** Novedades pendientes que la resolución del servidor también alcanza.
 *
 * El legacy (y el endpoint transaccional actual) resuelven **todas** las
 * novedades pendientes del mismo legajo + curso + período, no sólo la elegida.
 * La pantalla muestra ese grupo para que se entienda qué se está autorizando.
 */
export function novedadesDelGrupo(novedades: NovedadCurso[], referencia: NovedadCurso): NovedadCurso[] {
  const vistas = new Set<number>([referencia.cursoCargoNovedadId]);

  return novedades.filter((novedad) => {
    const mismaClave =
      novedad.legajoId === referencia.legajoId &&
      novedad.cursoId === referencia.cursoId &&
      novedad.anho === referencia.anho &&
      novedad.mes === referencia.mes;

    if (!mismaClave || vistas.has(novedad.cursoCargoNovedadId)) {
      return false;
    }
    vistas.add(novedad.cursoCargoNovedadId);
    return true;
  });
}

/** Cargo vigente del docente para el cargo tipo de la novedad, si todavía existe. */
export function buscarCargoActual(
  cargos: CursoCargoActual[],
  novedad: NovedadCurso
): CursoCargoActual | null {
  return (
    cargos.find(
      (cargo) => cargo.legajoId === novedad.legajoId && cargo.cargoTipoId === novedad.cargoTipoId
    ) ?? null
  );
}

export function formatearHoras(horas: number | null | undefined): string {
  return horas === null || horas === undefined ? 'sin horas' : `${horas} hs semanales`;
}

export function desarraigoTexto(valor: number | null | undefined): string {
  return valor === 1 ? 'con desarraigo' : 'sin desarraigo';
}

/**
 * Efecto de autorizar la novedad, en lenguaje llano y comparando contra el
 * cargo vigente. El orden de precedencia refleja el backend: alta (upsert)
 * manda sobre cambio, y cambio sobre baja.
 */
export function describirEfecto(novedad: NovedadCurso, actual: CursoCargoActual | null): string[] {
  const nuevo = `${formatearHoras(novedad.horasSemanales)}, ${desarraigoTexto(novedad.desarraigo)}`;
  const efectos: string[] = [];

  if (novedad.alta === 1) {
    efectos.push(
      actual
        ? `El cargo ya existe (${formatearHoras(actual.horasSemanales)}, ${desarraigoTexto(actual.desarraigo)}): se ajusta a ${nuevo}.`
        : `Crea el cargo con ${nuevo}.`
    );
  }

  if (novedad.cambio === 1 && novedad.alta !== 1) {
    efectos.push(
      actual
        ? `Cambia el cargo de ${formatearHoras(actual.horasSemanales)}, ${desarraigoTexto(actual.desarraigo)} a ${nuevo}.`
        : `Cambia el cargo a ${nuevo}, pero no se encontró el cargo vigente.`
    );
  }

  if (novedad.baja === 1 && novedad.alta !== 1) {
    efectos.push(
      actual
        ? `Elimina el cargo vigente (${formatearHoras(actual.horasSemanales)}, ${desarraigoTexto(actual.desarraigo)}).`
        : 'Elimina el cargo del docente en el curso, pero no se encontró un cargo vigente.'
    );
  }

  if (efectos.length === 0) {
    efectos.push('La novedad no declara alta, cambio ni baja.');
  }

  return efectos;
}
