import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '@haberes/shared-api';

import { ContribucionesService } from './contribuciones.service';
import { ControlContribucion, filaVacia } from './contribuciones.models';

describe('ContribucionesService', () => {
  let service: ContribucionesService;
  let http: HttpTestingController;

  const fila: ControlContribucion = {
    ...filaVacia(2026, 11),
    codigo: 'JUBPAT',
    nombre: 'Jubilación patronal',
    baseAfip: 1,
    tasa: 16.5,
    orden: 10,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api/haberes' },
      ],
    });
    service = TestBed.inject(ContribucionesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('consulta el catálogo del período', () => {
    let resultado: ControlContribucion[] | undefined;
    service.getPeriodo(2026, 11).subscribe((valor) => (resultado = valor));

    const request = http.expectOne('/api/haberes/core/contribucion/2026/11');
    expect(request.request.method).toBe('GET');
    request.flush([fila]);

    expect(resultado).toEqual([fila]);
  });

  it('guarda el período completo con un PUT', () => {
    service.guardar(2026, 11, [fila]).subscribe();

    const request = http.expectOne('/api/haberes/core/contribucion/2026/11');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body.filas).toHaveLength(1);
    expect(request.request.body.filas[0].codigo).toBe('JUBPAT');
    expect(request.request.body.filas[0].controlContribucionId).toBeUndefined();
    request.flush([fila]);
  });

  it('pide el seed desde Control con la marca de sobrescritura', () => {
    service.seed(2026, 11, true).subscribe();

    const request = http.expectOne('/api/haberes/core/contribucion/2026/11/seed');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ sobrescribir: true });
    request.flush([fila]);
  });

  it('copia el período anterior con la marca de sobrescritura', () => {
    service.copiar(2026, 11, false).subscribe();

    const request = http.expectOne('/api/haberes/core/contribucion/2026/11/copiar');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ sobrescribir: false });
    request.flush([fila]);
  });

  it('valida la configuración sin persistirla', () => {
    service.validar(2026, 11, [fila]).subscribe();

    const request = http.expectOne('/api/haberes/core/contribucion/2026/11/validar');
    expect(request.request.method).toBe('POST');
    expect(request.request.body.filas).toHaveLength(1);
    request.flush({ valido: true, errores: [] });
  });
});
