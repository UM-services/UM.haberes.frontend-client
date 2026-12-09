export interface ContribucionLinea {
  codigo: string;
  nombre: string;
  rubro: string | null;
  tipo: string | null;
  base: number | null;
  tasa: number | null;
  importeFijo: number | null;
  importe: number | null;
}

export interface ContribucionLegajo {
  legajoId: number;
  cuil: string;
  apellidoNombre: string;
  base1: number | null;
  base5: number | null;
  base8: number | null;
  base9: number | null;
  lineas: ContribucionLinea[];
  total: number;
}

export interface Conciliacion {
  anho: number;
  mes: number;
  totalCalculado: number;
  totalF931: number | null;
  diferencia: number | null;
  tolerancia: number;
  estado: 'OK' | 'DIFERENCIA' | 'SIN_F931';
  legajos: ContribucionLegajo[];
}

export interface CalculoContribucionRequest {
  legajoIds: number[];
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

export function etiquetaEstado(estado: Conciliacion['estado']): string {
  switch (estado) {
    case 'OK':
      return 'Conciliado';
    case 'DIFERENCIA':
      return 'Con diferencia';
    case 'SIN_F931':
      return 'Sin F.931';
    default:
      return estado;
  }
}
