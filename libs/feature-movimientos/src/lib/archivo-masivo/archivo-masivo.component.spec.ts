import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PermisosService } from '@haberes/shared-api';
import { of, throwError } from 'rxjs';

import { AcreditacionArchivoService } from '../acreditacion-archivo.service';
import {
  ArchivoAcreditacionJob,
  EstadoArchivoAcreditacionJob,
  OrdenPagoAcreditacionEstado,
} from '../movimientos.models';
import { ArchivoMasivoComponent } from './archivo-masivo.component';

describe('ArchivoMasivoComponent', () => {
  let fixture: ComponentFixture<ArchivoMasivoComponent>;
  let component: ArchivoMasivoComponent;
  let httpMock: HttpTestingController;
  let serviceStub: Record<string, ReturnType<typeof vi.fn>>;

  const estadoVacio: OrdenPagoAcreditacionEstado = {
    anho: 2026,
    mes: 11,
    fechaPago: '2026-11-30',
    bancos: [
      sinArchivo('santander'),
      sinArchivo('otrosbancos'),
    ],
    orden: {
      existe: false,
      acreditacionPagoId: null,
      puntoVenta: null,
      numeroComprobante: null,
      totalSantander: null,
      totalOtrosBancos: null,
    },
  };

  beforeEach(() => {
    Object.defineProperty(URL, 'createObjectURL', {
      value: () => 'blob:test',
      writable: true,
      configurable: true,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      value: () => undefined,
      writable: true,
      configurable: true,
    });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);

    serviceStub = {
      crearJob: vi.fn(),
      job: vi.fn(),
      jobs: vi.fn().mockReturnValue(of([])),
      rechazos: vi.fn().mockReturnValue(of([])),
      control: vi.fn().mockReturnValue(of(null)),
      descargar: vi.fn().mockReturnValue(of(new Blob(['x']))),
      reintentar: vi.fn(),
      ordenEstado: vi.fn().mockReturnValue(of(estadoVacio)),
      generarOrden: vi.fn(),
      eliminarPeriodo: vi.fn().mockReturnValue(of(void 0)),
      generar: vi.fn(),
      prepararLegajo: vi.fn(),
      prepararPeriodo: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AcreditacionArchivoService, useValue: serviceStub },
        { provide: PermisosService, useValue: { hasPermiso: () => true } },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ArchivoMasivoComponent);
    fixture.componentRef.setInput('banco', 'santander');
    component = fixture.componentInstance;
    fixture.detectChanges();
    httpMock.expectOne('/api/haberes/core/dependencia/').flush([]);
  });

  afterEach(() => httpMock.verify());

  it('deriva la salida de los checks como el legacy', () => {
    expect(component.salida()).toBe('T');

    component.administrativos.set(true);
    expect(component.salida()).toBe('A');

    component.administrativos.set(false);
    component.docentes.set(true);
    expect(component.salida()).toBe('D');

    component.administrativos.set(true);
    expect(component.salida()).toBe('T');
  });

  it('muestra CCI tildado por defecto tanto en Santander como en Otros Bancos', () => {
    expect(component.cci()).toBe(true);
    fixture.componentRef.setInput('banco', 'otrosbancos');
    fixture.detectChanges();
    expect(component.cci()).toBe(true);
  });

  it('consulta el control de cobertura con los filtros seleccionados', () => {
    const control = {
      anho: 2026,
      mes: 12,
      filtros: { salida: 'T', dependenciaId: 0, codigoId: 0, cci: true, fechaPago: '2026-12-18' },
      totalGeneral: { legajos: 2011, importe: 2738108250 },
      totalExcluidos: { legajos: 0, importe: 0 },
      cobertura: { completa: false, diferenciaLegajos: 1, diferenciaImporte: 440285 },
      bancos: [],
      faltantes: [
        {
          legajoId: 6191,
          apellidoNombre: 'SANFURGO, Franco Nicolás',
          documento: '40595504',
          dependenciaId: 90,
          salida: 'D',
          importeNeto: 440285,
          motivo: 'Sin CBU',
          detalle: 'Sin CBU en 2026/12 ni historial en legajo_banco',
          bancoSugerido: null,
        },
      ],
    };
    serviceStub['control'].mockReturnValue(of(control));
    component.anho.set(2026);
    component.mes.set(12);
    component.fechaPago.set('2026-12-18');

    component.analizarCobertura();

    expect(serviceStub['control']).toHaveBeenCalledWith({
      anho: 2026,
      mes: 12,
      fechaPago: '2026-12-18',
      salida: 'T',
      dependenciaId: 0,
      codigoId: 0,
      cci: true,
    });
    expect(component.control()?.faltantes[0].legajoId).toBe(6191);
    expect(component.control()?.cobertura.diferenciaImporte).toBe(440285);
  });

  it('crea el job con el body esperado y muestra rechazos al completar', () => {
    vi.useFakeTimers();
    try {
      const pendiente = job('PENDIENTE', 0);
      const completado = job('COMPLETADO', 100);
      serviceStub['crearJob'].mockReturnValue(of(pendiente));
      serviceStub['job'].mockReturnValue(of(completado));
      serviceStub['rechazos'].mockReturnValue(
        of([
          {
            legajoId: 9,
            apellidoNombre: 'Pérez, Juan',
            motivo: 'Excluido',
            importe: 1000,
            subtotal: 1000,
          },
        ]),
      );
      component.anho.set(2026);
      component.mes.set(11);
      component.fechaPago.set('2026-11-30');
      component.numEnvio.set(0);
      component.administrativos.set(true);

      component.generar();
      vi.advanceTimersByTime(0);

      expect(serviceStub['crearJob']).toHaveBeenCalledWith('santander', {
        anho: 2026,
        mes: 11,
        fechaPago: '2026-11-30',
        numEnvio: 1,
        salida: 'A',
        dependenciaId: 0,
        codigoId: 0,
        cci: true,
      });
      expect(component.rechazos().length).toBe(1);
      expect(component.mensaje()).toContain('santander-2026-11.txt');
      expect(component.generando()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('se engancha al job existente cuando el backend responde 409', () => {
    vi.useFakeTimers();
    try {
      const pendiente = job('PENDIENTE', 0);
      serviceStub['crearJob'].mockReturnValue(throwError(() => ({ status: 409, error: pendiente })));
      serviceStub['job'].mockReturnValue(of(job('COMPLETADO', 100)));
      component.fechaPago.set('2026-11-30');

      component.generar();
      vi.advanceTimersByTime(0);

      expect(component.jobActivo()?.jobId).toBe('job-1');
      expect(component.generando()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('exige fecha de pago antes de llamar al backend', () => {
    component.fechaPago.set('');

    component.generar();

    expect(serviceStub['crearJob']).not.toHaveBeenCalled();
    expect(component.error()).toContain('fecha de pago');
  });

  it('muestra el detalle del error 422', () => {
    component.fechaPago.set('2026-11-30');
    serviceStub['crearJob'].mockReturnValue(
      throwError(() => ({
        status: 422,
        error: { detail: 'Ningún legajo del período pudo acreditarse.' },
      })),
    );

    component.generar();

    expect(component.error()).toContain('Ningún legajo');
    expect(component.generando()).toBe(false);
  });

  it('genera la orden con los dos archivos completos', () => {
    const estado = {
      ...estadoVacio,
      bancos: [
        { ...sinArchivo('santander'), jobId: 'job-s', estado: 'COMPLETADO' as const },
        { ...sinArchivo('otrosbancos'), jobId: 'job-o', estado: 'COMPLETADO' as const },
      ],
      orden: { ...estadoVacio.orden, existe: true, puntoVenta: 15, numeroComprobante: 9 },
    };
    component.ordenEstado.set(estado);
    serviceStub['generarOrden'].mockReturnValue(of(estado));

    component.generarOrden();

    expect(serviceStub['generarOrden']).toHaveBeenCalledWith({
      anho: component.anho(),
      mes: component.mes(),
      fechaPago: component.fechaPago(),
      forzarParcial: false,
    });
    expect(component.mensaje()).toContain('PV 15-9');
  });
});

function sinArchivo(banco: 'santander' | 'otrosbancos') {
  return {
    banco,
    jobId: null,
    estado: 'SIN_ARCHIVO' as const,
    cantidad: null,
    total: null,
    completo: false,
    generadoEn: null,
  };
}

function job(estado: EstadoArchivoAcreditacionJob, progreso: number): ArchivoAcreditacionJob {
  const completo = estado === 'COMPLETADO';
  return {
    jobId: 'job-1',
    banco: 'santander',
    estado,
    etapa: completo ? 'GUARDANDO' : 'PREPARANDO',
    anho: 2026,
    mes: 11,
    fechaPago: '2026-11-30',
    numEnvio: 1,
    salida: 'T',
    dependenciaId: 0,
    codigoId: 0,
    cci: false,
    completo: true,
    totalLegajos: 10,
    procesados: progreso,
    progreso,
    cantidad: completo ? 2 : null,
    total: completo ? 150000 : null,
    nombreArchivo: completo ? 'santander-2026-11.txt' : null,
    mensaje: null,
    contenidoDisponible: completo,
    iniciado: '2026-11-30T10:00:00',
    finalizado: completo ? '2026-11-30T10:05:00' : null,
    created: '2026-11-30T10:00:00',
  };
}
