import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { API_URL } from '@haberes/shared-api';

import { ContribucionesComponent } from './contribuciones.component';
import { ControlContribucion, filaVacia } from './contribuciones.models';

describe('ContribucionesComponent', () => {
  let fixture: ComponentFixture<ContribucionesComponent>;
  let component: ContribucionesComponent;
  let http: HttpTestingController;

  const hoy = new Date();
  const anhoInicial = hoy.getFullYear();
  const mesInicial = hoy.getMonth() + 1;
  const url = `/api/haberes/core/contribucion/${anhoInicial}/${mesInicial}`;

  const fila: ControlContribucion = {
    ...filaVacia(anhoInicial, mesInicial),
    controlContribucionId: 1,
    codigo: 'JUBPAT',
    nombre: 'Jubilación patronal',
    baseAfip: 1,
    tasa: 16.5,
    orden: 10,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContribucionesComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api/haberes' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ContribucionesComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  function cargarVacio(): void {
    http.expectOne(url).flush([]);
    fixture.detectChanges();
  }

  it('inicia en el período actual y muestra el período vacío', () => {
    cargarVacio();

    expect(component.anho()).toBe(anhoInicial);
    expect(component.mes()).toBe(mesInicial);
    expect(component.esNuevo).toBe(true);
    expect(component.filas).toEqual([]);
    expect(component.error()).toBe('');
  });

  it('carga el catálogo existente', () => {
    http.expectOne(url).flush([fila]);
    fixture.detectChanges();

    expect(component.esNuevo).toBe(false);
    expect(component.filas).toHaveLength(1);
    expect(component.filas[0].codigo).toBe('JUBPAT');
    expect(component.activos).toBe(1);
  });

  it('agrega una fila y guarda el período completo', () => {
    cargarVacio();
    component.agregar();
    component.filas[0].codigo = 'prueba';
    component.filas[0].nombre = 'Prueba';
    component.filas[0].baseAfip = 1;
    component.filas[0].tasa = 10;
    component.filas[0].activo = 1;

    component.guardar();

    const request = http.expectOne(url);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body.filas[0].codigo).toBe('PRUEBA');
    request.flush([{ ...fila, codigo: 'PRUEBA', nombre: 'Prueba', tasa: 10 }]);
    fixture.detectChanges();

    expect(component.guardando()).toBe(false);
    expect(component.mensaje()).toContain('guardadas');
  });

  it('carga el seed desde Control cuando el período está vacío', () => {
    cargarVacio();

    component.sembrar();

    const request = http.expectOne(`${url}/seed`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ sobrescribir: false });
    request.flush([fila]);
    fixture.detectChanges();

    expect(component.filas).toHaveLength(1);
    expect(component.mensaje()).toContain('Seed');
  });

  it('valida localmente y no envía filas inválidas', () => {
    cargarVacio();
    component.agregar();

    component.guardar();

    http.expectNone(url);
    expect(component.error()).toContain('código es obligatorio');
  });
});
