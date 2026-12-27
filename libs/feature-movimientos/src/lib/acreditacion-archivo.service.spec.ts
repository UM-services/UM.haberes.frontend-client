import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AcreditacionArchivoService } from './acreditacion-archivo.service';
import { ArchivoAcreditacionRequest } from './movimientos.models';

describe('AcreditacionArchivoService', () => {
  let service: AcreditacionArchivoService;
  let httpMock: HttpTestingController;

  const base = '/api/haberes';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AcreditacionArchivoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('genera el archivo del banco indicado con el body completo', () => {
    const request: ArchivoAcreditacionRequest = {
      anho: 2026,
      mes: 11,
      fechaPago: '2026-11-30',
      numEnvio: 3,
      salida: 'A',
      dependenciaId: 7,
      cci: true,
      individual: false,
    };

    service.generar('otrosbancos', request).subscribe();

    const peticion = httpMock.expectOne(`${base}/core/acreditacion/archivo/otrosbancos`);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(request);
    peticion.flush({
      nombreArchivo: 'otrosbancos-2026-11-cci.txt',
      contenido: 'SEFE',
      cantidad: 1,
      total: 100,
      periodoAcreditado: true,
      rechazos: [],
    });
  });

  it('crea un job masivo en el endpoint asíncrono', () => {
    service
      .crearJob('santander', {
        anho: 2026,
        mes: 11,
        fechaPago: '2026-11-30',
        numEnvio: 1,
        salida: 'T',
        dependenciaId: 0,
        codigoId: 0,
        cci: false,
      })
      .subscribe();

    const peticion = httpMock.expectOne(`${base}/core/acreditacion/archivo/jobs/santander`);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body.anho).toBe(2026);
    peticion.flush({ jobId: 'job-1', estado: 'PENDIENTE' });
  });

  it('consulta el estado de un job', () => {
    service.job('job-1').subscribe();

    const peticion = httpMock.expectOne(`${base}/core/acreditacion/archivo/jobs/job-1`);
    expect(peticion.request.method).toBe('GET');
    peticion.flush({ jobId: 'job-1', estado: 'COMPLETADO' });
  });

  it('lista los jobs del período y banco', () => {
    service.jobs(2026, 11, 'otrosbancos').subscribe();

    const peticion = httpMock.expectOne(`${base}/core/acreditacion/archivo/jobs/periodo/2026/11/otrosbancos`);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([]);
  });

  it('descarga el contenido binario del job', () => {
    service.descargar('job-1').subscribe();

    const peticion = httpMock.expectOne(`${base}/core/acreditacion/archivo/jobs/job-1/contenido`);
    expect(peticion.request.method).toBe('GET');
    expect(peticion.request.responseType).toBe('blob');
    peticion.flush(new Blob(['H...']));
  });

  it('consulta y genera la orden de pago separada', () => {
    service.ordenEstado(2026, 11, '2026-11-30').subscribe();

    httpMock
      .expectOne(`${base}/core/acreditacion/orden-pago/2026/11/2026-11-30`)
      .flush({ anho: 2026, mes: 11, fechaPago: '2026-11-30', bancos: [], orden: { existe: false } });

    service
      .generarOrden({ anho: 2026, mes: 11, fechaPago: '2026-11-30', forzarParcial: false })
      .subscribe();

    const peticion = httpMock.expectOne(`${base}/core/acreditacion/orden-pago/`);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body.forzarParcial).toBe(false);
    peticion.flush({ anho: 2026, mes: 11, fechaPago: '2026-11-30', bancos: [], orden: { existe: true } });
  });

  it('prepara un legajo puntual', () => {
    service.prepararLegajo(123, 2026, 11).subscribe();

    const peticion = httpMock.expectOne(`${base}/core/legajobanco/preparar/123/2026/11`);
    expect(peticion.request.method).toBe('POST');
    peticion.flush({ anho: 2026, mes: 11, filas: [], sinCbu: [], sinLiquidacion: [] });
  });

  it('prepara el período completo', () => {
    service.prepararPeriodo(2026, 11).subscribe();

    const peticion = httpMock.expectOne(`${base}/core/legajobanco/preparar/2026/11`);
    expect(peticion.request.method).toBe('POST');
    peticion.flush({ anho: 2026, mes: 11, filas: [], sinCbu: [], sinLiquidacion: [] });
  });

  it('elimina los CBUs del período', () => {
    service.eliminarPeriodo(2026, 11).subscribe();

    const peticion = httpMock.expectOne(`${base}/core/legajobanco/periodo/2026/11`);
    expect(peticion.request.method).toBe('DELETE');
    peticion.flush(null);
  });

  it('consulta el control de cobertura del período', () => {
    service
      .control({
        anho: 2026,
        mes: 12,
        fechaPago: '2026-12-18',
        salida: 'T',
        dependenciaId: 0,
        codigoId: 0,
        cci: true,
      })
      .subscribe();

    const peticion = httpMock.expectOne(`${base}/core/acreditacion/archivo/control`);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body.cci).toBe(true);
    peticion.flush({
      anho: 2026,
      mes: 12,
      filtros: { salida: 'T', dependenciaId: 0, codigoId: 0, cci: true, fechaPago: '2026-12-18' },
      totalGeneral: { legajos: 1, importe: 440285 },
      totalExcluidos: { legajos: 0, importe: 0 },
      cobertura: { completa: false, diferenciaLegajos: 1, diferenciaImporte: 440285 },
      bancos: [],
      faltantes: [],
    });
  });
});
