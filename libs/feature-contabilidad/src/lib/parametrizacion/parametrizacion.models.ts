/** Parametrización de cuentas contables (frmImputCargos / frmImputClases / frmImputCodigos). */

export type TipoImputacion = 'cargos' | 'clases' | 'codigos';

export interface CampoCuenta {
  campo: string;
  etiqueta: string;
}

export interface ConfiguracionParametrizacion {
  tipo: TipoImputacion;
  titulo: string;
  descripcion: string;
  clavePermiso: string;
  endpoint: string;
  idCampo: string;
  dimensionCampo: string;
  dimensionEndpoint: string;
  dimensionIdCampo: string;
  dimensionEtiqueta: string;
  cuentas: CampoCuenta[];
}

export interface DependenciaRef {
  dependenciaId: number;
  nombre?: string;
  acronimo?: string;
  facultadId?: number;
  geograficaId?: number;
}

export interface FacultadRef {
  facultadId: number;
  nombre?: string;
}

export interface GeograficaRef {
  geograficaId: number;
  nombre?: string;
}

export interface DimensionRef {
  id: number;
  nombre: string;
}

export interface FilaImputacion {
  id: number;
  dependenciaId: number;
  facultadId: number;
  geograficaId: number;
  dimensionId: number;
  cuentas: Record<string, number | null>;
  pendiente: boolean;
}

export interface FormParametrizacion {
  filaId: number | null;
  dependenciaId: number | null;
  dimensionId: number | null;
  cuentas: Record<string, number | null>;
}

export const CONFIGURACIONES: Record<TipoImputacion, ConfiguracionParametrizacion> = {
  cargos: {
    tipo: 'cargos',
    titulo: 'Imputaciones Contables Cargos',
    descripcion:
      'Cuentas de sueldos y aportes por categoría y dependencia. Es la base que usa la ' +
      'imputación individual cuando el legajo tiene cargos.',
    clavePermiso: 'contabilidad.imputaciones_cargos',
    endpoint: 'categoriaimputacion',
    idCampo: 'categoriaImputacionId',
    dimensionCampo: 'categoriaId',
    dimensionEndpoint: 'categoria',
    dimensionIdCampo: 'categoriaId',
    dimensionEtiqueta: 'Categoría',
    cuentas: [
      { campo: 'cuentaSueldos', etiqueta: 'Cuenta de sueldos' },
      { campo: 'cuentaAportes', etiqueta: 'Cuenta de aportes' },
    ],
  },
  clases: {
    tipo: 'clases',
    titulo: 'Imputaciones Contables Cargos con Clase',
    descripcion:
      'Cuentas de sueldos y aportes por cargo con clase y dependencia. Se usa para los ' +
      'cargos con clase del legajo.',
    clavePermiso: 'contabilidad.imputaciones_cargos_clase',
    endpoint: 'cargoclaseimputacion',
    idCampo: 'cargoClaseImputacionId',
    dimensionCampo: 'cargoClaseId',
    dimensionEndpoint: 'cargoclase',
    dimensionIdCampo: 'cargoClaseId',
    dimensionEtiqueta: 'Cargo con clase',
    cuentas: [
      { campo: 'cuentaSueldos', etiqueta: 'Cuenta de sueldos' },
      { campo: 'cuentaAportes', etiqueta: 'Cuenta de aportes' },
    ],
  },
  codigos: {
    tipo: 'codigos',
    titulo: 'Imputaciones Contables Códigos',
    descripcion:
      'Cuentas de sueldos y aportes por código de concepto, con variantes para docente y no ' +
      'docente. Se usa para los conceptos liquidados del legajo.',
    clavePermiso: 'contabilidad.imputaciones_codigos',
    endpoint: 'codigoimputacion',
    idCampo: 'codigoImputacionId',
    dimensionCampo: 'codigoId',
    dimensionEndpoint: 'codigo',
    dimensionIdCampo: 'codigoId',
    dimensionEtiqueta: 'Código',
    cuentas: [
      { campo: 'cuentaSueldosDocente', etiqueta: 'Sueldos docente' },
      { campo: 'cuentaAportesDocente', etiqueta: 'Aportes docente' },
      { campo: 'cuentaSueldosNoDocente', etiqueta: 'Sueldos no docente' },
      { campo: 'cuentaAportesNoDocente', etiqueta: 'Aportes no docente' },
    ],
  },
};

export function formularioVacio(configuracion: ConfiguracionParametrizacion): FormParametrizacion {
  return {
    filaId: null,
    dependenciaId: null,
    dimensionId: null,
    cuentas: Object.fromEntries(configuracion.cuentas.map(({ campo }) => [campo, null])),
  };
}

export function numeroONulo(valor: unknown): number | null {
  if (valor === null || valor === undefined || valor === '') {
    return null;
  }
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : null;
}
