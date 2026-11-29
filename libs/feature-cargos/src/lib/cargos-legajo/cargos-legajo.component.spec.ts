import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import {
  AuthService,
  Persona,
  guardarLegajoActivo,
  leerLegajoActivo,
} from '@haberes/shared-api';
import { PersonaExactaComponent } from '@haberes/ui-layout';

import { CargosLegajoComponent } from './cargos-legajo.component';

describe('CargosLegajoComponent', () => {
  let fixture: ComponentFixture<CargosLegajoComponent>;
  let component: CargosLegajoComponent;
  let http: HttpTestingController;

  const persona: Persona = {
    legajoId: 2559,
    documento: 30111222,
    apellido: 'Pérez',
    nombre: 'Ana',
    apellidoNombre: 'Pérez, Ana',
  };

  const otraPersona: Persona = {
    legajoId: 2600,
    documento: 28999888,
    apellido: 'Gómez',
    nombre: 'Luis',
    apellidoNombre: 'Gómez, Luis',
  };

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { currentUser$: of({ legajoId: 999 }) } },
      ],
    });
    fixture = TestBed.createComponent(CargosLegajoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('restaura la persona activa al iniciar', () => {
    guardarLegajoActivo({ version: 1, legajoId: 2559, apellidoNombre: 'Pérez, Ana' });

    const fixture = TestBed.createComponent(CargosLegajoComponent);
    const nuevo = fixture.componentInstance;

    http.expectOne('/api/haberes/core/persona/2559').flush(persona);

    expect(nuevo.personaSeleccionada()).toEqual(persona);
    expect(leerLegajoActivo()?.legajoId).toBe(2559);
  });

  it('el bloque exacto emite al mismo funnel de la pantalla', () => {
    const exacta = fixture.debugElement.query(By.directive(PersonaExactaComponent))
      .componentInstance as PersonaExactaComponent;

    exacta.seleccionada.emit(persona);
    fixture.detectChanges();

    expect(component.personaSeleccionada()).toEqual(persona);
    expect(leerLegajoActivo()?.legajoId).toBe(2559);
  });

  it('elegir otra persona actualiza el legajo activo', () => {
    component.onPersonaSeleccionada(persona);

    expect(leerLegajoActivo()?.legajoId).toBe(2559);

    component.onPersonaSeleccionada(otraPersona);

    expect(component.personaSeleccionada()).toEqual(otraPersona);
    expect(leerLegajoActivo()?.legajoId).toBe(2600);
    expect(leerLegajoActivo()?.apellidoNombre).toBe('Gómez, Luis');
  });

  it('un null del buscador no borra el legajo activo', () => {
    component.onPersonaSeleccionada(persona);

    component.onPersonaSeleccionada(null);

    expect(component.personaSeleccionada()).toBeNull();
    expect(leerLegajoActivo()?.legajoId).toBe(2559);
  });
});
