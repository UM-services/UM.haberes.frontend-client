/**
 * Persistencia del legajo activo (la persona con la que se está trabajando) en la
 * sesión del navegador.
 *
 * Se guarda sólo el identificador y el nombre para mostrar: la persona completa
 * se recarga por legajo cuando hace falta. `sessionStorage` sobrevive a la
 * navegación entre opciones y a F5, pero no se comparte entre pestañas ni
 * sobrevive al cierre del navegador.
 *
 * Este módulo no depende de ningún servicio para que `AuthService.clearSession()`
 * pueda limpiar el legajo sin crear ciclos de inyección.
 */

export const LEGAJO_ACTIVO_KEY = 'haberes_legajo_activo';

export interface LegajoActivoGuardado {
  version: 1;
  legajoId: number;
  apellidoNombre: string | null;
}

function almacenamiento(): Storage | null {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage;
  } catch {
    return null;
  }
}

export function leerLegajoActivo(): LegajoActivoGuardado | null {
  const storage = almacenamiento();
  if (!storage) {
    return null;
  }
  try {
    const crudo = storage.getItem(LEGAJO_ACTIVO_KEY);
    if (!crudo) {
      return null;
    }
    const valor = JSON.parse(crudo) as Partial<LegajoActivoGuardado> | null;
    if (
      !valor ||
      valor.version !== 1 ||
      typeof valor.legajoId !== 'number' ||
      !Number.isFinite(valor.legajoId) ||
      valor.legajoId <= 0
    ) {
      storage.removeItem(LEGAJO_ACTIVO_KEY);
      return null;
    }
    return {
      version: 1,
      legajoId: valor.legajoId,
      apellidoNombre: typeof valor.apellidoNombre === 'string' ? valor.apellidoNombre : null,
    };
  } catch {
    // Payload corrupto: se descarta para no arrastrarlo en cada inicio.
    try {
      storage.removeItem(LEGAJO_ACTIVO_KEY);
    } catch {
      // Sin storage disponible: nada que limpiar.
    }
    return null;
  }
}

export function guardarLegajoActivo(valor: LegajoActivoGuardado): void {
  const storage = almacenamiento();
  if (!storage) {
    return;
  }
  try {
    storage.setItem(LEGAJO_ACTIVO_KEY, JSON.stringify(valor));
  } catch {
    // Sin storage disponible (modo privado/cuota): el estado en memoria sigue funcionando.
  }
}

/**
 * Contador de descartes. Permite que `LegajoActivoService` detecte un logout o
 * un 401 aunque el almacenamiento no esté disponible y limpie también su copia
 * en memoria.
 */
let descartes = 0;

export function descartesLegajoActivo(): number {
  return descartes;
}

export function olvidarLegajoActivo(): void {
  descartes += 1;
  const storage = almacenamiento();
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(LEGAJO_ACTIVO_KEY);
  } catch {
    // Idem: no hay nada que limpiar si el storage no está disponible.
  }
}
