export interface ReciboLinea {
  seccion: string;
  codigo: string;
  nombre: string;
  cantidad: number | null;
  unidad: string | null;
  baseCalculo: number | null;
  porcentaje: number | null;
  importe: number | null;
  rubro: string | null;
}

export interface ReciboEmpleador {
  razonSocial: string;
  cuit: string;
  domicilio: string;
  localidad: string;
}

export interface ReciboTrabajador {
  legajoId: number;
  cuil: string;
  documento: string;
  apellidoNombre: string;
  categoria: string;
  fechaIngreso: string;
  antiguedad: string;
}

export interface ReciboPeriodo {
  fechaDesde: string;
  fechaHasta: string;
  fechaPago: string;
  fechaDeposito: string;
}

export interface ReciboContenido {
  anho: number;
  mes: number;
  tipo: string;
  numero: string | null;
  empleador: ReciboEmpleador;
  trabajador: ReciboTrabajador;
  periodo: ReciboPeriodo;
  remunerativos: ReciboLinea[];
  noRemunerativos: ReciboLinea[];
  deducciones: ReciboLinea[];
  contribuciones: ReciboLinea[];
  totalRemunerativo: number;
  totalNoRemunerativo: number;
  totalDeduccion: number;
  totalContribuciones: number;
  neto: number;
  costoTotalEmpleador: number;
}

export interface ReciboEmitido {
  reciboId: number;
  numero: string;
  secuencia: number;
  legajoId: number;
  anho: number;
  mes: number;
  tipo: string;
  estado: string;
  fechaEmision: string;
  hashContenido: string;
  codigoVerificacion: string;
  totalRemunerativo: number;
  totalNoRemunerativo: number;
  totalDeduccion: number;
  totalNeto: number;
  totalContribuciones: number;
  contenido: ReciboContenido;
}

export const TIPOS_RECIBO: ReadonlyArray<{ valor: string; label: string }> = [
  { valor: 'MENSUAL', label: 'Mensual' },
  { valor: 'SAC', label: 'SAC' },
  { valor: 'VACACIONES', label: 'Vacaciones' },
  { valor: 'AJUSTE', label: 'Ajuste' },
];

export function textoPeriodo(anho: number, mes: number): string {
  return `${String(mes).padStart(2, '0')}/${anho}`;
}

export function mesAnterior(anho: number, mes: number): { anho: number; mes: number } {
  return mes === 1 ? { anho: anho - 1, mes: 12 } : { anho, mes: mes - 1 };
}

export function mesSiguiente(anho: number, mes: number): { anho: number; mes: number } {
  return mes === 12 ? { anho: anho + 1, mes: 1 } : { anho, mes: mes + 1 };
}

export interface ReciboResumen {
  reciboId: number;
  numero: string;
  legajoId: number;
  anho: number;
  mes: number;
  tipo: string;
  estado: string;
  fechaEmision: string;
  totalNeto: number;
  totalContribuciones: number;
  codigoVerificacion: string;
}

export interface ReciboPublico {
  numero: string;
  anho: number;
  mes: number;
  tipo: string;
  estado: string;
  hashContenido: string;
}

export interface ReciboLoteJob {
  jobId: string;
  anho: number;
  mes: number;
  tipo: string;
  estado: string;
  total: number;
  procesados: number;
  emitidos: number;
  errores: number;
  iniciado: string;
  finalizado: string | null;
}
