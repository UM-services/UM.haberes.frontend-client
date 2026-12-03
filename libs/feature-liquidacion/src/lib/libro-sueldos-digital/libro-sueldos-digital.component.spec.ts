import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { API_URL, Persona } from '@haberes/shared-api';

import { LibroSueldosDigitalComponent } from './libro-sueldos-digital.component';

describe('LibroSueldosDigitalComponent', () => {
  let fixture: ComponentFixture<LibroSueldosDigitalComponent>;
  let component: LibroSueldosDigitalComponent;
  let http: HttpTestingController;

  const hoy = new Date();
  const anhoInicial = hoy.getFullYear();
  const mesInicial = hoy.getMonth() + 1;

  const persona: Persona = {
    legajoId: 1001,
    apellido: 'Pérez',
    nombre: 'Ana',
    apellidoNombre: 'Pérez, Ana'
  };

  beforeEach(async () => {
    sessionStorage.clear();
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [LibroSueldosDigitalComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api/haberes' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LibroSueldosDigitalComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);

    Object.defineProperty(window.URL, 'createObjectURL', { value: vi.fn(() => 'blob:mock'), writable: true });
    Object.defineProperty(window.URL, 'revokeObjectURL', { value: vi.fn(), writable: true });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  });

  afterEach(() => http.verify());

  it('arranca en el período actual y con el grupo vacío', () => {
    expect(component.anho()).toBe(anhoInicial);
    expect(component.mes()).toBe(mesInicial);
    expect(component.grupo()).toEqual([]);
  });

  it('agrega una persona y evita duplicados', () => {
    component.onPersonaSeleccionada(persona);
    component.agregar();
    component.agregar();

    expect(component.grupo()).toHaveLength(1);
    expect(component.estaEnGrupo(persona.legajoId)).toBe(true);
    expect(component.puedeAgregar()).toBe(false);
  });

  it('elimina un legajo del grupo', () => {
    component.onPersonaSeleccionada(persona);
    component.agregar();

    component.eliminar(persona.legajoId);

    expect(component.grupo()).toEqual([]);
  });

  it('genera el ZIP del grupo con los legajos elegidos', () => {
    component.anho.set(2026);
    component.mes.set(9);
    component.onPersonaSeleccionada(persona);
    component.agregar();

    component.generarGrupo();
    expect(component.generandoGrupo()).toBe(true);

    const req = http.expectOne('/api/haberes/core/libroSueldo/generate/2026/9');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual([1001]);
    req.flush(new Blob(['zip'], { type: 'application/zip' }));

    expect(component.generandoGrupo()).toBe(false);
    expect(window.URL.createObjectURL).toHaveBeenCalled();
  });

  it('genera todos con una lista vacía', () => {
    component.anho.set(2026);
    component.mes.set(9);

    component.generarTodos();
    expect(component.generandoTodos()).toBe(true);

    const req = http.expectOne('/api/haberes/core/libroSueldo/generate/2026/9');
    expect(req.request.body).toEqual([]);
    req.flush(new Blob(['zip'], { type: 'application/zip' }));

    expect(component.generandoTodos()).toBe(false);
  });

  it('no genera el grupo si está vacío', () => {
    component.anho.set(2026);
    component.mes.set(9);

    component.generarGrupo();

    expect(component.error()).toContain('al menos un legajo');
    http.expectNone('/api/haberes/core/libroSueldo/generate/2026/9');
  });

  it('muestra el error del backend', () => {
    component.anho.set(2026);
    component.mes.set(9);

    component.generarTodos();
    http
      .expectOne('/api/haberes/core/libroSueldo/generate/2026/9')
      .flush(new Blob(['boom']), { status: 422, statusText: 'Unprocessable Entity' });

    expect(component.error()).toContain('No se pudo generar el Libro de Sueldos Digital');
    expect(component.generandoTodos()).toBe(false);
  });

  it('no genera si el período es inválido', () => {
    component.anho.set(1999);

    component.generarTodos();

    expect(component.error()).toContain('año');
    http.expectNone('/api/haberes/core/libroSueldo/generate/1999/' + component.mes());
  });
});
