import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '@haberes/shared-api';

import { ParametrizacionContableService } from './parametrizacion.service';
import { CONFIGURACIONES } from './parametrizacion.models';

describe('ParametrizacionContableService', () => {
  let service: ParametrizacionContableService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api/haberes' },
      ],
    });
    service = TestBed.inject(ParametrizacionContableService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista las filas del endpoint de la configuración', () => {
    service.filas(CONFIGURACIONES.clases).subscribe();

    http.expectOne('/api/haberes/core/cargoclaseimputacion/').flush([]);
  });

  it('crea y actualiza según la configuración', () => {
    service.crear(CONFIGURACIONES.codigos, { dependenciaId: 1 }).subscribe();
    const crear = http.expectOne('/api/haberes/core/codigoimputacion/');
    expect(crear.request.method).toBe('POST');
    crear.flush({});

    service.actualizar(CONFIGURACIONES.codigos, 7, { dependenciaId: 1 }).subscribe();
    const actualizar = http.expectOne('/api/haberes/core/codigoimputacion/7');
    expect(actualizar.request.method).toBe('PUT');
    actualizar.flush({});
  });

  it('carga catálogos y busca cuentas', () => {
    service.dependencias().subscribe();
    http.expectOne('/api/haberes/core/dependencia/').flush([]);

    service.facultades().subscribe();
    http.expectOne('/api/haberes/core/facultad/').flush([]);

    service.geograficas().subscribe();
    http.expectOne('/api/haberes/core/geografica/').flush([]);

    service.dimensiones(CONFIGURACIONES.cargos).subscribe();
    http.expectOne('/api/haberes/core/categoria/').flush([]);

    service.buscarCuentas('2010').subscribe();
    const buscar = http.expectOne('/api/haberes/core/cuenta/search/true');
    expect(buscar.request.body).toEqual(['2010']);
    buscar.flush([]);
  });
});
