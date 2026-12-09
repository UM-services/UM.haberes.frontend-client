export interface Empresa {
  empresaId: number | null;
  razonSocial: string;
  cuit: string;
  domicilio: string;
  localidad: string;
  logoPath: string;
  certificadoPath: string;
  activo: number;
  created?: string | null;
  updated?: string | null;
}

export interface EmpresaRequest {
  razonSocial: string;
  cuit: string;
  domicilio: string;
  localidad: string;
  logoPath: string;
  certificadoPath: string;
  activo: number;
}

export function empresaVacia(): Empresa {
  return {
    empresaId: null,
    razonSocial: '',
    cuit: '',
    domicilio: '',
    localidad: '',
    logoPath: '',
    certificadoPath: '',
    activo: 1,
  };
}

export function aEmpresaRequest(empresa: Empresa): EmpresaRequest {
  return {
    razonSocial: empresa.razonSocial.trim(),
    cuit: empresa.cuit.replace(/\D/g, ''),
    domicilio: empresa.domicilio.trim(),
    localidad: empresa.localidad.trim(),
    logoPath: empresa.logoPath.trim(),
    certificadoPath: empresa.certificadoPath.trim(),
    activo: empresa.activo,
  };
}

export function validarEmpresa(empresa: Empresa): string[] {
  const errores: string[] = [];
  if (!empresa.razonSocial.trim()) {
    errores.push('La razón social es obligatoria');
  }
  if (!/^\d{11}$/.test(empresa.cuit.replace(/\D/g, ''))) {
    errores.push('El CUIT debe tener 11 dígitos');
  }
  if (!empresa.domicilio.trim()) {
    errores.push('El domicilio es obligatorio');
  }
  return errores;
}
