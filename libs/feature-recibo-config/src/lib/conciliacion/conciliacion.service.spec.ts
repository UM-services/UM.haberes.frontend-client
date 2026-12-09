import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '@haberes/shared-api';

import { ConciliacionService } from './conciliacion.service';
import { Conciliacion } from './conciliacion.models';

describe('ConciliacionService', () => {
  let service: ConciliacionService;
  let http: HttpTestingController;

  const respuesta: Conciliacion = {
    anho: 2026,
    mes: 11,
    totalCalculado: 220,
    totalF931: 220,
    diferencia: 0,
    tolerancia: 1,
    estado: 'OK',
    legajos: [],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api/haberes' },
      ],
    });
    service = TestBed.inject(ConciliacionService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('conciliación del período completo', () => {
    let resultado: Conciliacion | undefined;
    service.conciliar(2026, 11).subscribe((valor) => (resultado = valor));

    const request = http.expectOne('/api/haberes/core/contribucion/2026/11/conciliar');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ legajoIds: [] });
    request.flush(respuesta);

    expect(resultado).toEqual(respuesta);
  });

  it('conciliación de legajos seleccionados', () => {
    service.conciliar(2026, 11, [1, 2]).subscribe();

    const request = http.expectOne('/api/haberes/core/contribucion/2026/11/conciliar');
    expect(request.request.body).toEqual({ legajoIds: [1, 2] });
    request.flush(respuesta);
  });
});
