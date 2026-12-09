import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '@haberes/shared-api';

import { EmpresaService } from './empresa.service';
import { Empresa, empresaVacia } from './empresa.models';

describe('EmpresaService', () => {
  let service: EmpresaService;
  let http: HttpTestingController;

  const empresa: Empresa = {
    ...empresaVacia(),
    empresaId: 1,
    razonSocial: 'Universidad de Mendoza',
    cuit: '30518594466',
    domicilio: 'Boulogne Sur Mer 683',
    localidad: 'Mendoza',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api/haberes' },
      ],
    });
    service = TestBed.inject(EmpresaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('consulta la empresa actual', () => {
    let resultado: Empresa | null | undefined;
    service.getActual().subscribe((valor) => (resultado = valor));

    const request = http.expectOne('/api/haberes/core/empresa/actual');
    expect(request.request.method).toBe('GET');
    request.flush(empresa);

    expect(resultado).toEqual(empresa);
  });

  it('crea la empresa con un POST', () => {
    service.crear(empresa).subscribe();

    const request = http.expectOne('/api/haberes/core/empresa');
    expect(request.request.method).toBe('POST');
    expect(request.request.body.cuit).toBe('30518594466');
    request.flush(empresa);
  });

  it('actualiza la empresa con el id en la ruta', () => {
    service.actualizar(empresa, 1).subscribe();

    const request = http.expectOne('/api/haberes/core/empresa/1');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body.razonSocial).toBe('Universidad de Mendoza');
    request.flush(empresa);
  });
});
