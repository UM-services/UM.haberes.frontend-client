import { AnotadorRow, EstadoAnotacion, GrupoHistorial } from './anotador.models';

/** Estado de la novedad derivado de los flags del legacy (`autorizado` / `rechazado`). */
export function estadoDeAnotacion(item: AnotadorRow | null | undefined): EstadoAnotacion {
  if (!item) {
    return 'pendiente';
  }
  if (item.autorizado === 1) {
    return 'autorizada';
  }
  if (item.rechazado === 1) {
    return 'rechazada';
  }
  return 'pendiente';
}

export function etiquetaEstado(estado: EstadoAnotacion): string {
  switch (estado) {
    case 'autorizada':
      return 'Autorizada';
    case 'rechazada':
      return 'Rechazada';
    default:
      return 'Pendiente';
  }
}

/**
 * Filtro local de la bandeja: cada palabra del término debe aparecer en el
 * apellido/nombre, el legajo, el texto de la novedad o la facultad.
 *
 * No se usa `/anotador/pendientefiltro`: ese endpoint filtra por docente y no
 * tiene variante por facultad, mientras que acá se filtra también por texto,
 * sobre datos que la pantalla ya tiene cargados.
 */
export function filtrarAnotaciones(items: AnotadorRow[], termino: string): AnotadorRow[] {
  const palabras = normalizar(termino)
    .split(/\s+/)
    .filter(Boolean);

  if (palabras.length === 0) {
    return items;
  }

  return items.filter((item) => {
    const texto = normalizar(
      [
        item.persona?.apellidoNombre,
        item.persona?.apellido,
        item.persona?.nombre,
        item.legajoId,
        item.anotacion,
        item.facultad?.reducido,
        item.facultad?.nombre
      ]
        .filter((valor) => valor !== null && valor !== undefined && valor !== '')
        .join(' ')
    );

    return palabras.every((palabra) => texto.includes(palabra));
  });
}

/** Minúsculas y sin tildes: "Gómez" tiene que aparecer buscando "gomez". */
function normalizar(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/**
 * Histórico anterior al período en revisión, agrupado por mes/año y en el orden
 * en que llega (el backend devuelve por `anotadorId` descendente).
 */
export function agruparHistoricoAnterior(
  historial: AnotadorRow[],
  anho: number,
  mes: number
): GrupoHistorial[] {
  const grupos = new Map<string, GrupoHistorial>();

  for (const item of historial) {
    if (item.anho === anho && item.mes === mes) {
      continue;
    }

    const clave = `${item.anho}-${String(item.mes).padStart(2, '0')}`;
    let grupo = grupos.get(clave);
    if (!grupo) {
      grupo = {
        clave,
        etiqueta: `${String(item.mes).padStart(2, '0')}/${item.anho}`,
        items: []
      };
      grupos.set(clave, grupo);
    }
    grupo.items.push(item);
  }

  return [...grupos.values()];
}
