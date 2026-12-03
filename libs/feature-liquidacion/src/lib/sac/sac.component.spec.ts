import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { API_URL } from '@haberes/shared-api';

import { SacComponent } from './sac.component';

describe('SacComponent', () => {
  let fixture: ComponentFixture<SacComponent>;
  let component: SacComponent;
  let http: HttpTestingController;

  const hoy = new Date();
  const anhoInicial = hoy.getFullYear();
  const semestreInicial = hoy.getMonth() + 1 <= 6 ? 1 : 2;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SacComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api/haberes' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SacComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);

    Object.defineProperty(window.URL, 'createObjectURL', { value: vi.fn(() => 'blob:mock'), writable: true });
    Object.defineProperty(window.URL, 'revokeObjectURL', { value: vi.fn(), writable: true });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
  });

  afterEach(() => http.verify());

  it('arranca en el año actual y en el semestre correcto', () => {
    expect(component.anho()).toBe(anhoInicial);
    expect(component.semestre()).toBe(semestreInicial);
    expect(component.adelanto()).toBe(false);
  });

  it('simula y descarga el XLSX del semestre', () => {
    component.anho.set(2026);
    component.cambiarSemestre(2);

    component.simular();
    expect(component.simulando()).toBe(true);

    http
      .expectOne('/api/haberes/core/sac/simular/2026/2')
      .flush(new Blob(['xlsx'], { type: 'application/octet-stream' }));

    expect(component.simulando()).toBe(false);
    expect(window.URL.createObjectURL).toHaveBeenCalled();
  });

  it('genera con confirmación y envía el adelanto', () => {
    component.anho.set(2026);
    component.cambiarSemestre(1);
    component.cambiarAdelanto(true);
    vi.mocked(window.confirm).mockReturnValue(true);

    component.generar();
    expect(component.generando()).toBe(true);

    const req = http.expectOne('/api/haberes/core/sac/generar/2026/1/1');
    expect(req.request.method).toBe('POST');
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(component.generando()).toBe(false);
    expect(component.exito()).toContain('terminada');
  });

  it('no genera si el usuario cancela la confirmación', () => {
    vi.mocked(window.confirm).mockReturnValue(false);

    component.generar();

    expect(component.generando()).toBe(false);
    http.expectNone('/api/haberes/core/sac/generar/' + component.anho() + '/' + component.semestre() + '/0');
  });

  it('muestra el error del backend al generar', () => {
    component.anho.set(2026);
    component.cambiarSemestre(1);

    component.generar();
    http
      .expectOne('/api/haberes/core/sac/generar/2026/1/0')
      .flush({ detail: 'No hay liquidaciones para el semestre' }, { status: 422, statusText: 'Unprocessable Entity' });

    expect(component.error()).toContain('No hay liquidaciones');
    expect(component.generando()).toBe(false);
  });

  it('no simula si el período es inválido', () => {
    component.anho.set(1999);

    component.simular();

    expect(component.error()).toContain('año');
    http.expectNone('/api/haberes/core/sac/simular/1999/' + component.semestre());
  });
});
