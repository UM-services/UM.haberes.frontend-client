import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { API_URL } from '@haberes/shared-api';

import { ConciliacionComponent } from './conciliacion.component';
import { Conciliacion, mesAnterior } from './conciliacion.models';

describe('ConciliacionComponent', () => {
  let fixture: ComponentFixture<ConciliacionComponent>;
  let component: ConciliacionComponent;
  let http: HttpTestingController;

  const hoy = new Date();
  const anhoInicial = hoy.getFullYear();
  const mesInicial = hoy.getMonth() + 1;

  function url(anho = anhoInicial, mes = mesInicial): string {
    return `/api/haberes/core/contribucion/${anho}/${mes}/conciliar`;
  }

  function respuesta(estado: Conciliacion['estado'] = 'OK'): Conciliacion {
    return {
      anho: anhoInicial,
      mes: mesInicial,
      totalCalculado: 220,
      totalF931: estado === 'SIN_F931' ? null : 220,
      diferencia: estado === 'SIN_F931' ? null : 0,
      tolerancia: 1,
      estado,
      legajos: [
        {
          legajoId: 1,
          cuil: '20123456789',
          apellidoNombre: 'Pérez, Ana',
          base1: 1000,
          base5: 1000,
          base8: 1000,
          base9: 1000,
          lineas: [],
          total: 220,
        },
      ],
    };
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConciliacionComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api/haberes' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ConciliacionComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('calcula y muestra la conciliación del período actual', () => {
    http.expectOne(url()).flush(respuesta());
    fixture.detectChanges();

    expect(component.conciliacion()?.estado).toBe('OK');
    expect(component.estado).toBe('Conciliado');
    expect(fixture.nativeElement.textContent).toContain('220');
  });

  it('muestra el estado sin F.931', () => {
    http.expectOne(url()).flush(respuesta('SIN_F931'));
    fixture.detectChanges();

    expect(component.estado).toBe('Sin F.931');
    expect(fixture.nativeElement.textContent).toContain('No hay totales del F.931');
  });

  it('navega al período anterior', () => {
    http.expectOne(url()).flush(respuesta());
    const anterior = mesAnterior(anhoInicial, mesInicial);

    component.irAnterior();

    http.expectOne(url(anterior.anho, anterior.mes)).flush(respuesta());
    expect(component.anho()).toBe(anterior.anho);
    expect(component.mes()).toBe(anterior.mes);
  });
});
