import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { API_URL } from '@haberes/shared-api';

import { SicoreComponent } from './sicore.component';
import { AfipResponse } from './sicore.models';

describe('SicoreComponent', () => {
  let fixture: ComponentFixture<SicoreComponent>;
  let component: SicoreComponent;
  let http: HttpTestingController;

  const hoy = new Date();
  const anhoInicial = hoy.getFullYear();
  const mesInicial = hoy.getMonth() + 1;

  const respuesta: AfipResponse = {
    nombreArchivo: 'sicore-2026-09.txt',
    variante: 'SICORE',
    contenido: btoa('linea de prueba'),
    cantidadRegistros: 2,
    omitidos: [],
    advertencias: []
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SicoreComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api/haberes' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SicoreComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);

    Object.defineProperty(window.URL, 'createObjectURL', { value: vi.fn(() => 'blob:mock'), writable: true });
    Object.defineProperty(window.URL, 'revokeObjectURL', { value: vi.fn(), writable: true });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  });

  afterEach(() => http.verify());

  it('arranca en el período actual y en SICORE', () => {
    expect(component.anho()).toBe(anhoInicial);
    expect(component.mes()).toBe(mesInicial);
    expect(component.variante()).toBe('sicore');
  });

  it('navega al mes anterior con rollover', () => {
    component.anho.set(2026);
    component.mes.set(1);

    component.irAnterior();

    expect(component.anho()).toBe(2025);
    expect(component.mes()).toBe(12);
  });

  it('genera y descarga el archivo SICORE', () => {
    component.anho.set(2026);
    component.mes.set(9);

    component.generar();
    expect(component.generando()).toBe(true);

    http.expectOne('/api/haberes/core/afip/sicore/2026/9').flush(respuesta);

    expect(component.generando()).toBe(false);
    expect(component.resultado()).toEqual(respuesta);
    expect(window.URL.createObjectURL).toHaveBeenCalled();
  });

  it('usa la variante registral seleccionada', () => {
    component.anho.set(2026);
    component.mes.set(9);
    component.seleccionarVariante('registral-docente');

    component.generar();

    http.expectOne('/api/haberes/core/afip/registral-docente/2026/9').flush({
      ...respuesta,
      nombreArchivo: 'registral-docente-2026-09.txt',
      variante: 'REGISTRAL_DOCENTE'
    });

    expect(component.resultado()?.variante).toBe('REGISTRAL_DOCENTE');
  });

  it('muestra los omitidos y no descarga si no hay registros', () => {
    component.anho.set(2026);
    component.mes.set(9);

    component.generar();
    http.expectOne('/api/haberes/core/afip/sicore/2026/9').flush({
      ...respuesta,
      cantidadRegistros: 0,
      contenido: '',
      omitidos: [{ legajoId: 7, apellidoNombre: 'Pérez, Ana', motivo: 'Sin CUIL' }],
      advertencias: ['1 legajo omitido']
    });

    expect(component.resultado()?.cantidadRegistros).toBe(0);
    expect(component.resultado()?.omitidos).toHaveLength(1);
    expect(window.URL.createObjectURL).not.toHaveBeenCalled();
  });

  it('muestra el error del backend', () => {
    component.anho.set(2026);
    component.mes.set(9);

    component.generar();
    http
      .expectOne('/api/haberes/core/afip/sicore/2026/9')
      .flush({ detail: 'No se pudo generar' }, { status: 422, statusText: 'Unprocessable Entity' });

    expect(component.error()).toContain('No se pudo generar');
    expect(component.generando()).toBe(false);
  });

  it('no genera si el período es inválido', () => {
    component.anho.set(1999);

    component.generar();

    expect(component.error()).toContain('año');
    http.expectNone('/api/haberes/core/afip/sicore/1999/' + component.mes());
  });

  it('descarta el resultado al cambiar de variante', () => {
    component.resultado.set(respuesta);

    component.seleccionarVariante('registral-no-docente');

    expect(component.resultado()).toBeNull();
  });
});
