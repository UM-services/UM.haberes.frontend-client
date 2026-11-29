import { Persona } from '@haberes/shared-api';

/** Facultad embebida en cada anotación (resumen de `facultad` de haberes-core). */
export interface AnotadorFacultad {
  facultadId: number;
  nombre?: string | null;
  reducido?: string | null;
}

/**
 * Registro de `anotador` de haberes-core: una novedad que una facultad remite
 * para el período y que Liquidación visa (autoriza o rechaza) con una respuesta.
 */
export interface AnotadorRow {
  anotadorId: number;
  legajoId: number;
  anho: number;
  mes: number;
  facultadId: number | null;
  anotacion: string | null;
  visado: number | null;
  ipVisado: string | null;
  user: string | null;
  respuesta: string | null;
  autorizado: number | null;
  rechazado: number | null;
  rectorado: number | null;
  transferido: number | null;
  created?: string | null;
  updated?: string | null;
  persona?: Persona | null;
  facultad?: AnotadorFacultad | null;
}

export type EstadoAnotacion = 'pendiente' | 'autorizada' | 'rechazada';

/** Período del histórico (agrupación de la línea de tiempo). */
export interface GrupoHistorial {
  clave: string;
  etiqueta: string;
  items: AnotadorRow[];
}

export type TabAnotador = 'pendientes' | 'revisados';
