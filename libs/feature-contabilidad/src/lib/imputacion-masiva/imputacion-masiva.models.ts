/**
 * Imputación masiva de haberes (`frmAsiento.frm` de bonos.vb6).
 *
 * Los nombres siguen los contratos de `haberes-core` (`/contable/asientoSueldos`).
 */

export interface AsientoSueldosLinea {
  numeroCuenta: number;
  nombreCuenta?: string | null;
  debita: number;
  importe: number;
  concepto?: string | null;
  ajustable?: boolean;
}

export interface AdvertenciaAsiento {
  codigo: string;
  mensaje: string;
  numeroCuenta?: number | null;
}

export interface AcreditacionPeriodo {
  acreditacionId: number;
  fechaContable: string | null;
  ordenContable: number | null;
  sueldosOriginal: number;
  sueldosAjustados: number;
  contribucionesPatronales: number;
}

export interface TotalesSueldosPeriodo {
  totalRemunerativo: number;
  totalNoRemunerativo: number;
  totalNeto: number;
  totalImputado: number;
  totalAportes: number;
  totalLeyesSociales: number;
}

export interface EjercicioPeriodo {
  desde: string | null;
  hasta: string | null;
}

export interface AsientoActual {
  fecha: string | null;
  orden: number | null;
  lineas: AsientoSueldosLinea[];
  totalDebe: number;
  totalHaber: number;
  cuadra: boolean;
}

export interface DiferenciaPeriodo {
  legajoId: number;
  diferencia: number;
  acumulado: number;
}

export interface AsientoSueldosPeriodo {
  anho: number;
  mes: number;
  acreditacion: AcreditacionPeriodo | null;
  totales: TotalesSueldosPeriodo;
  ejercicio: EjercicioPeriodo | null;
  asiento: AsientoActual | null;
  diferencias: DiferenciaPeriodo[];
}

export interface AsientoSueldosPropuesta {
  anho: number;
  mes: number;
  concepto: string;
  lineas: AsientoSueldosLinea[];
  totalDebe: number;
  totalHaber: number;
  cuadra: boolean;
  totalSueldos: number;
  totalContribuciones: number;
  advertencias: AdvertenciaAsiento[];
}

export interface AsientoSueldosResultado {
  anho: number;
  mes: number;
  fecha: string;
  orden: number;
  vinculo: string;
  lineas: AsientoSueldosLinea[];
  totalDebe: number;
  totalHaber: number;
  cuadra: boolean;
  advertencias: AdvertenciaAsiento[];
}

export interface AsientoSueldosPropuestaRequest {
  anho: number;
  mes: number;
  sueldosAjustado: number | null;
  lineasManuales: AsientoSueldosLinea[];
}

export interface AsientoSueldosGenerarRequest {
  anho: number;
  mes: number;
  numero: number | null;
  concepto: string;
  sueldosOriginal: number | null;
  sueldosAjustado: number | null;
  contribucionesPatronales: number | null;
  lineas: AsientoSueldosLinea[];
}

export type EstadoAsientoSueldosJob =
  | 'PENDIENTE'
  | 'EN_PROCESO'
  | 'COMPLETADO'
  | 'ERROR'
  | 'CANCELADO';

export type EtapaAsientoSueldosJob = 'ENCOLADO' | 'LIMPIANDO' | 'GENERANDO' | 'FINALIZANDO';

export interface ErrorAsientoSueldos {
  legajoId: number;
  mensaje: string;
}

export interface AsientoSueldosJob {
  jobId: string;
  estado: EstadoAsientoSueldosJob;
  etapa: EtapaAsientoSueldosJob | null;
  anho: number;
  mes: number;
  totalLegajos: number;
  procesados: number;
  progreso: number;
  errores: ErrorAsientoSueldos[];
  mensaje: string | null;
  intentos: number;
  iniciado: string | null;
  finalizado: string | null;
  created: string | null;
  updated: string | null;
}

export interface InicioAsientoSueldosJob {
  iniciado: boolean;
  motivo: string | null;
  job: AsientoSueldosJob | null;
}

export interface CuentaContable {
  numeroCuenta: number;
  nombre: string;
}

export interface LineaFormulario {
  numeroCuenta: number | null;
  nombreCuenta: string;
  debita: 0 | 1;
  importe: number | null;
  concepto: string;
}

export function lineaVacia(concepto: string): LineaFormulario {
  return { numeroCuenta: null, nombreCuenta: '', debita: 1, importe: null, concepto };
}

export function permitirSoloNumeros(valor: string): string {
  return valor.replace(/[^\d]/g, '');
}

export function mesAnterior(anho: number, mes: number): { anho: number; mes: number } {
  return mes === 1 ? { anho: anho - 1, mes: 12 } : { anho, mes: mes - 1 };
}

export function mesSiguiente(anho: number, mes: number): { anho: number; mes: number } {
  return mes === 12 ? { anho: anho + 1, mes: 1 } : { anho, mes: mes + 1 };
}

export function textoPeriodo(anho: number, mes: number): string {
  return `${String(mes).padStart(2, '0')}/${anho}`;
}

export function conceptoPeriodo(anho: number, mes: number): string {
  return `Sueldos ${String(mes).padStart(2, '0')}/${anho}`;
}
