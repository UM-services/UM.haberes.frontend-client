import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '@haberes/shared-api';

import { ImputacionMasivaService } from './imputacion-masiva.service';

describe('ImputacionMasivaService', () => {
  let service: ImputacionMasivaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api/haberes' },
      ],
    });
    service = TestBed.inject(ImputacionMasivaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('carga el período por año y mes', () => {
    service.getPeriodo(2026, 11).subscribe();

    const req = http.expectOne('/api/haberes/core/contable/asientoSueldos/periodo/2026/11');
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('previsualiza la propuesta con el body esperado', () => {
    service.proponer({ anho: 2026, mes: 11, sueldosAjustado: null, lineasManuales: [] }).subscribe();

    const req = http.expectOne('/api/haberes/core/contable/asientoSueldos/preview');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      anho: 2026,
      mes: 11,
      sueldosAjustado: null,
      lineasManuales: [],
    });
    req.flush({});
  });

  it('genera el asiento en la ruta raíz', () => {
    service
      .generar({
        anho: 2026,
        mes: 11,
        numero: 140,
        concepto: 'Sueldos 11/2026',
        sueldosOriginal: 1000,
        sueldosAjustado: null,
        contribucionesPatronales: 150,
        lineas: [],
      })
      .subscribe();

    const req = http.expectOne('/api/haberes/core/contable/asientoSueldos');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.numero).toBe(140);
    req.flush({});
  });

  it('separa el borrado del asiento del de las imputaciones', () => {
    service.borrarAsiento(2026, 11).subscribe();
    service.borrarImputaciones(2026, 11).subscribe();

    http.expectOne('/api/haberes/core/contable/asientoSueldos/2026/11').flush(null);
    http.expectOne('/api/haberes/core/contable/asientoSueldos/imputaciones/2026/11').flush(null);
  });

  it('crea y consulta el job de generación individual', () => {
    service.crearJob(2026, 11).subscribe();
    const crear = http.expectOne('/api/haberes/core/contable/asientoSueldos/individuales');
    expect(crear.request.method).toBe('POST');
    expect(crear.request.body).toEqual({ anho: 2026, mes: 11 });
    crear.flush({});

    service.job('j1').subscribe();
    http.expectOne('/api/haberes/core/contable/asientoSueldos/individuales/jobs/j1').flush({});

    service.jobs(2026, 11).subscribe();
    http
      .expectOne('/api/haberes/core/contable/asientoSueldos/individuales/jobs/periodo/2026/11')
      .flush([]);
  });

  it('busca cuentas contables por condiciones', () => {
    service.buscarCuentas('2010').subscribe();

    const req = http.expectOne('/api/haberes/core/cuenta/search/true');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(['2010']);
    req.flush([]);
  });

  it('descarga la planilla y el cruce como blob', () => {
    service.descargarPlanilla(2026, 1, 2026, 11).subscribe();
    const planilla = http.expectOne(
      '/api/haberes/core/sheet/comparaImputacionSueldos/2026/1/2026/11',
    );
    expect(planilla.request.responseType).toBe('blob');
    planilla.flush(new Blob());

    service.descargarCruce(2026, 11).subscribe();
    const cruce = http.expectOne('/api/haberes/core/sheet/cruceImputaciones/2026/11');
    expect(cruce.request.responseType).toBe('blob');
    cruce.flush(new Blob());
  });
});
