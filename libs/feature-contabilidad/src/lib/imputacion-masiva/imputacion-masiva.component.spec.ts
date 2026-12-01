import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { API_URL } from '@haberes/shared-api';

import { ImputacionMasivaComponent } from './imputacion-masiva.component';
import { AsientoSueldosPeriodo } from './imputacion-masiva.models';

describe('ImputacionMasivaComponent', () => {
  let fixture: ComponentFixture<ImputacionMasivaComponent>;
  let component: ImputacionMasivaComponent;
  let http: HttpTestingController;

  const hoy = new Date();
  const anho = hoy.getFullYear();
  const mes = hoy.getMonth() + 1;
  const concepto = `Sueldos ${String(mes).padStart(2, '0')}/${anho}`;

  function periodo(): AsientoSueldosPeriodo {
    return {
      anho,
      mes,
      acreditacion: {
        acreditacionId: 1,
        fechaContable: '2026-11-30T00:00:00Z',
        ordenContable: 140,
        sueldosOriginal: 1000,
        sueldosAjustados: 1000,
        contribucionesPatronales: 150,
      },
      totales: {
        totalRemunerativo: 800,
        totalNoRemunerativo: 100,
        totalNeto: 700,
        totalImputado: 1000,
        totalAportes: 150,
        totalLeyesSociales: 210,
      },
      ejercicio: { desde: '2026-03-01', hasta: '2027-02-28' },
      asiento: {
        fecha: '2026-11-30',
        orden: 140,
        lineas: [
          {
            numeroCuenta: 20101010002,
            nombreCuenta: 'Sueldos a pagar',
            debita: 0,
            importe: 700,
            concepto,
          },
        ],
        totalDebe: 0,
        totalHaber: 700,
        cuadra: false,
      },
      diferencias: [{ legajoId: 2559, diferencia: -15, acumulado: -15 }],
    };
  }

  function cargarPeriodo(): void {
    const req = http.expectOne(`/api/haberes/core/contable/asientoSueldos/periodo/${anho}/${mes}`);
    req.flush(periodo());
    http
      .expectOne(`/api/haberes/core/contable/asientoSueldos/individuales/jobs/periodo/${anho}/${mes}`)
      .flush([]);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImputacionMasivaComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api/haberes' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ImputacionMasivaComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function crear(): void {
    fixture.detectChanges();
    cargarPeriodo();
    fixture.detectChanges();
  }

  it('carga el período, las líneas y las diferencias', () => {
    crear();

    expect(component.acreditacion?.ordenContable).toBe(140);
    expect(component.lineas().length).toBe(1);
    expect(component.diferencias().length).toBe(1);
    expect(component.totalHaber()).toBe(700);
    expect(component.cuadra()).toBe(false);
  });

  it('propone el asiento y muestra las advertencias', () => {
    crear();

    component.proponer();
    const req = http.expectOne('/api/haberes/core/contable/asientoSueldos/preview');
    expect(req.request.body.anho).toBe(anho);
    req.flush({
      anho,
      mes,
      concepto: 'Sueldos 11/2026',
      lineas: [
        { numeroCuenta: 100, debita: 1, importe: 100 },
        { numeroCuenta: 200, debita: 0, importe: 100 },
      ],
      totalDebe: 100,
      totalHaber: 100,
      cuadra: true,
      totalSueldos: 100,
      totalContribuciones: 0,
      advertencias: [{ codigo: 'CUENTA_INEXISTENTE', mensaje: 'Falta una cuenta' }],
    });

    expect(component.lineas().length).toBe(2);
    expect(component.cuadra()).toBe(true);
    expect(component.advertencias().length).toBe(1);
  });

  it('genera el asiento con el orden del período', () => {
    crear();
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true);

    component.generar();
    const req = http.expectOne('/api/haberes/core/contable/asientoSueldos');
    expect(req.request.body.numero).toBe(140);
    expect(req.request.body.concepto).toBe(concepto);
    req.flush({
      anho,
      mes,
      fecha: '2026-11-30',
      orden: 141,
      vinculo: 'Asiento de Sueldos 11/2026',
      lineas: [],
      totalDebe: 700,
      totalHaber: 700,
      cuadra: true,
      advertencias: [],
    });
    // La recarga posterior del período y del historial.
    cargarPeriodo();

    expect(component.mensaje()).toContain('141');
    expect(component.numeroAsiento()).toBe(140);
    confirmar.mockRestore();
  });

  it('no genera si el usuario cancela un asiento descuadrado', () => {
    crear();
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);

    component.generar();

    expect(confirmar).toHaveBeenCalled();
    http.expectNone('/api/haberes/core/contable/asientoSueldos');
    confirmar.mockRestore();
  });

  it('inicia el job de generación individual', () => {
    crear();
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true);

    component.generarIndividuales();
    const req = http.expectOne('/api/haberes/core/contable/asientoSueldos/individuales');
    expect(req.request.body).toEqual({ anho, mes });
    req.flush({
      iniciado: true,
      motivo: null,
      job: {
        jobId: 'j1',
        estado: 'PENDIENTE',
        etapa: 'ENCOLADO',
        anho,
        mes,
        totalLegajos: 0,
        procesados: 0,
        progreso: 0,
        errores: [],
        mensaje: null,
        intentos: 0,
        iniciado: null,
        finalizado: null,
        created: null,
        updated: null,
      },
    });

    expect(component.job()?.jobId).toBe('j1');
    expect(component.mensaje()).toContain('Proceso iniciado');
    confirmar.mockRestore();
    fixture.destroy();
  });
});
