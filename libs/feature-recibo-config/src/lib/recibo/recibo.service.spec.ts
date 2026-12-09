import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '@haberes/shared-api';

import { ReciboService } from './recibo.service';
import { ReciboEmitido } from './recibo.models';

describe('ReciboService', () => {
  let service: ReciboService;
  let http: HttpTestingController;

  const recibo = { reciboId: 10, numero: 'R-202611-MENSUAL-00001' } as ReciboEmitido;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api/haberes' },
      ],
    });
    service = TestBed.inject(ReciboService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('emite el recibo con el tipo en el cuerpo', () => {
    service.emitir(2026, 11, 1, 'MENSUAL').subscribe();

    const request = http.expectOne('/api/haberes/core/recibo/2026/11/emitir/1');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ tipo: 'MENSUAL' });
    request.flush(recibo);
  });

  it('descarga el PDF desde el servicio de reportes', () => {
    service.pdf(10).subscribe();

    const request = http.expectOne('/api/haberes/report/ui/recibo/pdf/10');
    expect(request.request.method).toBe('GET');
    expect(request.request.responseType).toBe('blob');
    request.flush(new Blob(['pdf']));
  });

  it('lista los recibos del período', () => {
    service.listarPeriodo(2026, 11).subscribe();

    const request = http.expectOne('/api/haberes/core/recibo/periodo/2026/11');
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('registra la entrega del recibo', () => {
    service.registrarEntrega(10).subscribe();

    const request = http.expectOne('/api/haberes/core/recibo/10/entrega');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ medio: 'PORTAL' });
    request.flush(recibo);
  });

  it('verifica un recibo por código público', () => {
    service.verificarPublico('abc123').subscribe();

    const request = http.expectOne('/api/haberes/core/recibo/publico/abc123');
    expect(request.request.method).toBe('GET');
    request.flush({});
  });

  it('inicia un lote de emisión', () => {
    service.iniciarLote(2026, 11, 'MENSUAL').subscribe();

    const request = http.expectOne('/api/haberes/core/recibo/lote/2026/11');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ tipo: 'MENSUAL', legajoIds: [] });
    request.flush({ jobId: 'job-1' });
  });

  it('descarga el ZIP del lote', () => {
    service.zipLote('job-1').subscribe();

    const request = http.expectOne('/api/haberes/report/ui/recibo/zip/job-1');
    expect(request.request.method).toBe('GET');
    expect(request.request.responseType).toBe('blob');
    request.flush(new Blob(['zip']));
  });

  it('descarga el PDF público con el código del recibo', () => {
    service.pdfPublico('6A70CF2709FC4A74').subscribe();

    const request = http.expectOne('/api/haberes/report/publico/recibo/pdf/6A70CF2709FC4A74');
    expect(request.request.method).toBe('GET');
    expect(request.request.responseType).toBe('blob');
    request.flush(new Blob(['pdf']));
  });
});
