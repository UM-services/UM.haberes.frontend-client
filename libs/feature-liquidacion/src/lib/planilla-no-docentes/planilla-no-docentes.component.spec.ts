import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { API_URL } from '@haberes/shared-api';

import { PlanillaNoDocentesComponent } from './planilla-no-docentes.component';

describe('PlanillaNoDocentesComponent', () => {
  let fixture: ComponentFixture<PlanillaNoDocentesComponent>;
  let component: PlanillaNoDocentesComponent;
  let http: HttpTestingController;

  const hoy = new Date();
  const anhoInicial = hoy.getFullYear();
  const mesInicial = hoy.getMonth() + 1;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlanillaNoDocentesComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api/haberes' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PlanillaNoDocentesComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);

    Object.defineProperty(window.URL, 'createObjectURL', { value: vi.fn(() => 'blob:mock'), writable: true });
    Object.defineProperty(window.URL, 'revokeObjectURL', { value: vi.fn(), writable: true });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  });

  afterEach(() => http.verify());

  it('arranca en el período actual', () => {
    expect(component.anho()).toBe(anhoInicial);
    expect(component.mes()).toBe(mesInicial);
  });

  it('navega con rollover de año', () => {
    component.anho.set(2026);
    component.mes.set(1);

    component.irAnterior();

    expect(component.anho()).toBe(2025);
    expect(component.mes()).toBe(12);
  });

  it('descarga la planilla de categorías', () => {
    component.anho.set(2026);
    component.mes.set(9);

    component.descargarCategorias();
    expect(component.cargandoCategorias()).toBe(true);

    http
      .expectOne('/api/haberes/core/planilla-no-docentes/categorias/2026/9')
      .flush(new Blob(['xlsx'], { type: 'application/octet-stream' }));

    expect(component.cargandoCategorias()).toBe(false);
    expect(window.URL.createObjectURL).toHaveBeenCalled();
  });

  it('descarga la planilla de códigos', () => {
    component.anho.set(2026);
    component.mes.set(9);

    component.descargarCodigos();

    http
      .expectOne('/api/haberes/core/planilla-no-docentes/codigos/2026/9')
      .flush(new Blob(['xlsx'], { type: 'application/octet-stream' }));

    expect(component.cargandoCodigos()).toBe(false);
    expect(window.URL.createObjectURL).toHaveBeenCalled();
  });

  it('muestra el error del backend', () => {
    component.anho.set(2026);
    component.mes.set(9);

    component.descargarCategorias();
    http
      .expectOne('/api/haberes/core/planilla-no-docentes/categorias/2026/9')
      .flush(new Blob(['boom']), { status: 500, statusText: 'Server Error' });

    expect(component.error()).toContain('No se pudo descargar la planilla de categorías');
    expect(component.cargandoCategorias()).toBe(false);
  });

  it('no descarga si el período es inválido', () => {
    component.anho.set(1999);

    component.descargarCategorias();

    expect(component.error()).toContain('año');
    http.expectNone('/api/haberes/core/planilla-no-docentes/categorias/1999/' + component.mes());
  });
});
