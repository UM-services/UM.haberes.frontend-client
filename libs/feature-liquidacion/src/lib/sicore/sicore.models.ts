export type VarianteAfip = 'sicore' | 'registral-docente' | 'registral-no-docente';

export interface LegajoOmitidoAfip {
  legajoId: number;
  apellidoNombre: string;
  motivo: string;
}

/** Contrato de `GET /api/haberes/core/afip/{variante}/{anho}/{mes}`. */
export interface AfipResponse {
  nombreArchivo: string;
  variante: 'SICORE' | 'REGISTRAL_DOCENTE' | 'REGISTRAL_NO_DOCENTE';
  /** Archivo TXT en Base64 (windows-1252, CRLF). */
  contenido: string;
  cantidadRegistros: number;
  omitidos: LegajoOmitidoAfip[];
  advertencias: string[];
}

export interface OpcionVarianteAfip {
  valor: VarianteAfip;
  etiqueta: string;
  descripcion: string;
}

export const VARIANTES_AFIP: readonly OpcionVarianteAfip[] = [
  {
    valor: 'sicore',
    etiqueta: 'SICORE',
    descripcion: 'Retenciones y devoluciones de ganancias (códigos 81, 88 y 90).'
  },
  {
    valor: 'registral-docente',
    etiqueta: 'Registral Docente',
    descripcion: 'Altas registrales de los legajos docentes liquidados en el período.'
  },
  {
    valor: 'registral-no-docente',
    etiqueta: 'Registral No Docente',
    descripcion: 'Altas registrales de los legajos no docentes liquidados en el período.'
  }
];
