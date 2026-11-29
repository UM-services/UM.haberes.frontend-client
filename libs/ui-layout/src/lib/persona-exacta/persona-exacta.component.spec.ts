import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Persona } from '@haberes/shared-api';

import { PersonaExactaComponent } from './persona-exacta.component';

const PERSONA: Persona = {
  legajoId: 2559,
  documento: 30111222,
  apellido: 'Pérez',
  nombre: 'Ana',
  apellidoNombre: 'Pérez, Ana',
};

const OTRA_PERSONA: Persona = {
  legajoId: 2600,
  documento: 28999888,
  apellido: 'Gómez',
  nombre: 'Luis',
  apellidoNombre: 'Gómez, Luis',
};

describe('PersonaExactaComponent', () => {
  let fixture: ComponentFixture<PersonaExactaComponent>;
  let component: PersonaExactaComponent;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PersonaExactaComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(PersonaExactaComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  const selecciones: Persona[] = [];
  const errores: string[] = [];

  beforeEach(() => {
    selecciones.length = 0;
    errores.length = 0;
    component.seleccionada.subscribe((persona) => selecciones.push(persona));
    component.errorBusqueda.subscribe((mensaje) => errores.push(mensaje));
  });

  it('renderiza Legajo y Documento con las etiquetas por defecto', () => {
    const labels = [...fixture.nativeElement.querySelectorAll('label')].map((label: HTMLLabelElement) =>
      label.textContent?.trim(),
    );

    expect(labels).toEqual(['Legajo', 'Documento']);
  });

  it('sincroniza los campos con [persona] sin emitir selección', () => {
    fixture.componentRef.setInput('persona', PERSONA);
    fixture.detectChanges();

    expect(component.legajoTexto()).toBe('2559');
    expect(component.documentoTexto()).toBe('30111222');
    expect(selecciones).toEqual([]);

    fixture.componentRef.setInput('persona', null);
    fixture.detectChanges();

    expect(component.legajoTexto()).toBe('');
    expect(component.documentoTexto()).toBe('');
  });

  it('busca por legajo con ENTER/blur, emite la persona y sincroniza ambos campos', () => {
    component.onLegajo('2559');
    component.buscarPorLegajo();

    const req = http.expectOne('/api/haberes/core/persona/2559');
    expect(req.request.method).toBe('GET');
    req.flush(PERSONA);

    expect(selecciones).toEqual([PERSONA]);
    expect(component.legajoTexto()).toBe('2559');
    expect(component.documentoTexto()).toBe('30111222');
    expect(component.mensajeError()).toBeNull();
  });

  it('busca por documento, emite la persona y sincroniza ambos campos', () => {
    component.onDocumento('30111222');
    component.buscarPorDocumento();

    const req = http.expectOne('/api/haberes/core/persona/documento/30111222');
    expect(req.request.method).toBe('GET');
    req.flush(PERSONA);

    expect(selecciones).toEqual([PERSONA]);
    expect(component.legajoTexto()).toBe('2559');
    expect(component.documentoTexto()).toBe('30111222');
  });

  it('no repite el GET si el legajo/documento ya es el de la persona actual', () => {
    fixture.componentRef.setInput('persona', PERSONA);
    fixture.detectChanges();

    component.buscarPorLegajo();
    component.buscarPorDocumento();

    http.expectNone('/api/haberes/core/persona/2559');
    http.expectNone('/api/haberes/core/persona/documento/30111222');
  });

  it('no consulta con valores vacíos o no numéricos', () => {
    component.onLegajo('abc');
    component.buscarPorLegajo();
    component.onLegajo('');
    component.buscarPorLegajo();
    component.onDocumento('12a');
    component.buscarPorDocumento();

    http.expectNone('/api/haberes/core/persona/2559');
    http.expectNone('/api/haberes/core/persona/documento/30111222');
  });

  it('descarta la respuesta vieja si se lanzó otra búsqueda', () => {
    component.onLegajo('2559');
    component.buscarPorLegajo();
    const reqLegajo = http.expectOne('/api/haberes/core/persona/2559');

    component.onDocumento('28999888');
    component.buscarPorDocumento();
    const reqDocumento = http.expectOne('/api/haberes/core/persona/documento/28999888');

    reqDocumento.flush(OTRA_PERSONA);
    reqLegajo.flush(PERSONA);

    expect(selecciones).toEqual([OTRA_PERSONA]);
    expect(component.legajoTexto()).toBe('2600');
    expect(component.documentoTexto()).toBe('28999888');
  });

  it('con 404 conserva lo tipeado y emite el error del core sin seleccionar', () => {
    component.onLegajo('9999');
    component.buscarPorLegajo();

    http
      .expectOne('/api/haberes/core/persona/9999')
      .flush({ detail: 'No existe el legajo 9999' }, { status: 404, statusText: 'Not Found' });

    expect(selecciones).toEqual([]);
    expect(component.legajoTexto()).toBe('9999');
    expect(component.mensajeError()).toBe('No existe el legajo 9999');
    expect(errores).toEqual(['No existe el legajo 9999']);
  });

  it('limpia campos y error sin emitir selección', () => {
    component.onLegajo('2559');
    component.buscarPorLegajo();
    http.expectOne('/api/haberes/core/persona/2559').flush(PERSONA);

    component.limpiar();

    expect(component.legajoTexto()).toBe('');
    expect(component.documentoTexto()).toBe('');
    expect(component.mensajeError()).toBeNull();
    expect(selecciones).toEqual([PERSONA]);
  });
});
