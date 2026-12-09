/**
 * Contrato de la pantalla Contribuciones.
 *
 * Es una tabla nueva (`control_contribucion`), separada de `control`: cargar o
 * ajustar estos valores no modifica las tasas del Control del Período ni el
 * circuito de liquidación existente.
 */

export type TipoContribucion = 'LEGAL' | 'CONVENCIONAL' | 'OTRO';

export type RubroContribucion =
  | 'SEGURIDAD_SOCIAL'
  | 'OBRA_SOCIAL'
  | 'INSSJP'
  | 'ART'
  | 'SINDICAL'
  | 'CAMARA'
  | 'OTRO';

export interface ControlContribucion {
  controlContribucionId: number | null;
  anho: number;
  mes: number;
  codigo: string;
  nombre: string;
  /** 1, 4, 5, 8, 9 o 10. null = importe fijo. */
  baseAfip: number | null;
  tasa: number;
  importeFijo: number;
  tipo: TipoContribucion;
  rubro: RubroContribucion;
  orden: number;
  /** 1 = activa, 0 = inactiva. */
  activo: number;
  observacion: string;
  created?: string | null;
  updated?: string | null;
}

export interface ControlContribucionRequest {
  codigo: string;
  nombre: string;
  baseAfip: number | null;
  tasa: number;
  importeFijo: number;
  tipo: TipoContribucion;
  rubro: RubroContribucion;
  orden: number;
  activo: number;
  observacion: string;
}

export interface ControlContribucionLoteRequest {
  filas: ControlContribucionRequest[];
}

export interface CopiarContribucionRequest {
  sobrescribir: boolean;
}

export interface ValidacionContribucionResponse {
  valido: boolean;
  errores: string[];
}

export const BASES_AFIP: ReadonlyArray<{ valor: number | null; label: string }> = [
  { valor: null, label: 'Fija' },
  { valor: 1, label: 'Base 1' },
  { valor: 4, label: 'Base 4' },
  { valor: 5, label: 'Base 5' },
  { valor: 8, label: 'Base 8' },
  { valor: 9, label: 'Base 9' },
  { valor: 10, label: 'Base 10' },
];

export const TIPOS_CONTRIBUCION: ReadonlyArray<{ valor: TipoContribucion; label: string }> = [
  { valor: 'LEGAL', label: 'Legal' },
  { valor: 'CONVENCIONAL', label: 'Convencional' },
  { valor: 'OTRO', label: 'Otro' },
];

export const RUBROS_CONTRIBUCION: ReadonlyArray<{ valor: RubroContribucion; label: string }> = [
  { valor: 'SEGURIDAD_SOCIAL', label: 'Seguridad social' },
  { valor: 'OBRA_SOCIAL', label: 'Obra social' },
  { valor: 'INSSJP', label: 'INSSJP' },
  { valor: 'ART', label: 'ART' },
  { valor: 'SINDICAL', label: 'Sindical' },
  { valor: 'CAMARA', label: 'Cámara' },
  { valor: 'OTRO', label: 'Otro' },
];

export function filaVacia(anho: number, mes: number, orden = 0): ControlContribucion {
  return {
    controlContribucionId: null,
    anho,
    mes,
    codigo: '',
    nombre: '',
    baseAfip: null,
    tasa: 0,
    importeFijo: 0,
    tipo: 'LEGAL',
    rubro: 'OTRO',
    orden,
    activo: 1,
    observacion: '',
  };
}

export function normalizarFila(fila: ControlContribucion): ControlContribucion {
  return {
    ...fila,
    codigo: (fila.codigo ?? '').trim().toUpperCase(),
    nombre: (fila.nombre ?? '').trim(),
    baseAfip: fila.baseAfip === 0 ? null : fila.baseAfip,
    tasa: fila.tasa == null ? 0 : Number(fila.tasa),
    importeFijo: fila.importeFijo == null ? 0 : Number(fila.importeFijo),
    orden: fila.orden == null ? 0 : Number(fila.orden),
    activo: fila.activo == null ? 1 : Number(fila.activo),
    observacion: (fila.observacion ?? '').trim(),
  };
}

export function aRequest(fila: ControlContribucion): ControlContribucionRequest {
  const normalizada = normalizarFila(fila);
  return {
    codigo: normalizada.codigo,
    nombre: normalizada.nombre,
    baseAfip: normalizada.baseAfip,
    tasa: normalizada.tasa,
    importeFijo: normalizada.importeFijo,
    tipo: normalizada.tipo,
    rubro: normalizada.rubro,
    orden: normalizada.orden,
    activo: normalizada.activo,
    observacion: normalizada.observacion,
  };
}

export function validarFilas(filas: ReadonlyArray<ControlContribucion>): string[] {
  const errores: string[] = [];
  if (filas.length === 0) {
    return ['Debe cargar al menos una contribución'];
  }

  const codigos = new Set<string>();
  let hayActiva = false;

  filas.forEach((fila, indice) => {
    const normalizada = normalizarFila(fila);
    const prefijo = `Fila ${indice + 1}: `;

    if (!normalizada.codigo) {
      errores.push(`${prefijo}el código es obligatorio`);
    } else if (!/^[A-Z0-9_]{1,10}$/.test(normalizada.codigo)) {
      errores.push(`${prefijo}el código debe tener hasta 10 caracteres A-Z, 0-9 o _`);
    }
    if (codigos.has(normalizada.codigo)) {
      errores.push(`${prefijo}el código ${normalizada.codigo} está repetido`);
    }
    codigos.add(normalizada.codigo);

    if (!normalizada.nombre) {
      errores.push(`${prefijo}el nombre es obligatorio`);
    } else if (normalizada.nombre.length > 100) {
      errores.push(`${prefijo}el nombre supera los 100 caracteres`);
    }

    if (
      normalizada.baseAfip != null &&
      ![1, 4, 5, 8, 9, 10].includes(normalizada.baseAfip)
    ) {
      errores.push(`${prefijo}la base AFIP debe ser 1, 4, 5, 8, 9, 10 o fija`);
    }
    if (normalizada.tasa < 0 || normalizada.tasa > 100) {
      errores.push(`${prefijo}la tasa debe estar entre 0 y 100`);
    }
    if (normalizada.importeFijo < 0) {
      errores.push(`${prefijo}el importe fijo no puede ser negativo`);
    }
    if (normalizada.tasa > 0 && normalizada.baseAfip == null) {
      errores.push(`${prefijo}si la tasa es mayor a 0, debe indicar la base AFIP`);
    }
    if (normalizada.orden < 0) {
      errores.push(`${prefijo}el orden no puede ser negativo`);
    }
    if (normalizada.activo !== 0 && normalizada.activo !== 1) {
      errores.push(`${prefijo}activo debe ser 0 o 1`);
    }
    if (normalizada.activo === 1) {
      hayActiva = true;
    }
  });

  if (!hayActiva) {
    errores.push('Debe quedar al menos una contribución activa');
  }
  return errores;
}

export function etiquetaBase(base: number | null): string {
  return BASES_AFIP.find((opcion) => opcion.valor === base)?.label ?? `Base ${base}`;
}

export function etiquetaTipo(tipo: TipoContribucion): string {
  return TIPOS_CONTRIBUCION.find((opcion) => opcion.valor === tipo)?.label ?? tipo;
}

export function etiquetaRubro(rubro: RubroContribucion): string {
  return RUBROS_CONTRIBUCION.find((opcion) => opcion.valor === rubro)?.label ?? rubro;
}

export function textoPeriodo(anho: number, mes: number): string {
  return `${String(mes).padStart(2, '0')}/${anho}`;
}

export function mesAnterior(anho: number, mes: number): { anho: number; mes: number } {
  return mes === 1 ? { anho: anho - 1, mes: 12 } : { anho, mes: mes - 1 };
}

export function mesSiguiente(anho: number, mes: number): { anho: number; mes: number } {
  return mes === 12 ? { anho: anho + 1, mes: 1 } : { anho, mes: mes + 1 };
}
