import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { Persona } from '../auth/auth.service';
import { LegajoActivoService } from './legajo-activo.service';
import {
  LEGAJO_ACTIVO_KEY,
  guardarLegajoActivo,
  leerLegajoActivo,
  olvidarLegajoActivo,
} from './legajo-activo.storage';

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

const sembrar = (legajoId: number, apellidoNombre: string | null = null) =>
  guardarLegajoActivo({ version: 1, legajoId, apellidoNombre });

describe('LegajoActivoService', () => {
  let service: LegajoActivoService;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(LegajoActivoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('fijar() persiste sólo el legajo y el nombre, y deja la persona en memoria', () => {
    service.fijar(PERSONA);

    expect(service.persona()).toEqual(PERSONA);
    expect(leerLegajoActivo()).toEqual({
      version: 1,
      legajoId: 2559,
      apellidoNombre: 'Pérez, Ana',
    });
  });

  it('fijar() con la misma persona no reescribe el almacenamiento', () => {
    service.fijar(PERSONA);
    const setItem = vi.spyOn(Storage.prototype, 'setItem');

    service.fijar(PERSONA);

    expect(setItem).not.toHaveBeenCalled();
    setItem.mockRestore();
  });

  it('restaurar() con la persona en memoria emite sin HTTP', () => {
    service.fijar(PERSONA);

    let resultado: Persona | null | undefined;
    service.restaurar().subscribe((persona) => (resultado = persona));

    expect(resultado).toEqual(PERSONA);
    http.expectNone('/api/haberes/core/persona/2559');
  });

  it('restaurar() recarga la persona si en memoria sólo hay una versión parcial', () => {
    service.fijar({ legajoId: 2559, apellido: '', nombre: '', apellidoNombre: 'Legajo 2559' });

    let resultado: Persona | null | undefined;
    service.restaurar().subscribe((persona) => (resultado = persona));

    http.expectOne('/api/haberes/core/persona/2559').flush(PERSONA);

    expect(resultado).toEqual(PERSONA);
    expect(service.persona()).toEqual(PERSONA);
  });

  it('restaurar() desde sessionStorage recarga la persona por legajo y la cachea', () => {
    sembrar(2559, 'Pérez, Ana');

    let resultado: Persona | null | undefined;
    service.restaurar().subscribe((persona) => (resultado = persona));

    const req = http.expectOne('/api/haberes/core/persona/2559');
    expect(req.request.method).toBe('GET');
    req.flush(PERSONA);

    expect(resultado).toEqual(PERSONA);
    expect(service.persona()).toEqual(PERSONA);
  });

  it('restaurar() con 404 olvida el legajo y emite null', () => {
    sembrar(2559, 'Pérez, Ana');

    let resultado: Persona | null | undefined;
    service.restaurar().subscribe((persona) => (resultado = persona));

    http
      .expectOne('/api/haberes/core/persona/2559')
      .flush({ detail: 'No existe' }, { status: 404, statusText: 'Not Found' });

    expect(resultado).toBeNull();
    expect(leerLegajoActivo()).toBeNull();
    expect(service.persona()).toBeNull();
  });

  it('restaurar() con error de red conserva el legajo y devuelve la persona mínima', () => {
    sembrar(2559, 'Pérez, Ana');

    let resultado: Persona | null | undefined;
    service.restaurar().subscribe((persona) => (resultado = persona));

    http
      .expectOne('/api/haberes/core/persona/2559')
      .flush(null, { status: 500, statusText: 'Server Error' });

    expect(resultado).toEqual({
      legajoId: 2559,
      apellido: '',
      nombre: '',
      apellidoNombre: 'Pérez, Ana',
    });
    expect(leerLegajoActivo()?.legajoId).toBe(2559);
  });

  it('restaurar() descarta la respuesta vieja si mientras tanto se eligió otra persona', () => {
    sembrar(2559, 'Pérez, Ana');

    let resultado: Persona | null | undefined;
    service.restaurar().subscribe((persona) => (resultado = persona));

    const req = http.expectOne('/api/haberes/core/persona/2559');
    service.fijar(OTRA_PERSONA);
    req.flush(PERSONA);

    expect(resultado).toBeNull();
    expect(service.persona()?.legajoId).toBe(2600);
    expect(leerLegajoActivo()?.legajoId).toBe(2600);
  });

  it('restaurar() no reutiliza una carga en curso de otro legajo', () => {
    sembrar(2559, 'Pérez, Ana');

    let primero: Persona | null | undefined;
    service.restaurar().subscribe((persona) => (primero = persona));
    const reqVieja = http.expectOne('/api/haberes/core/persona/2559');

    service.fijar({ legajoId: 2600, apellido: '', nombre: '', apellidoNombre: 'Gómez, Luis' });

    let segundo: Persona | null | undefined;
    service.restaurar().subscribe((persona) => (segundo = persona));
    const reqNueva = http.expectOne('/api/haberes/core/persona/2600');

    reqVieja.flush(PERSONA);
    reqNueva.flush(OTRA_PERSONA);

    expect(primero).toBeNull();
    expect(segundo).toEqual(OTRA_PERSONA);
    expect(service.persona()?.legajoId).toBe(2600);
  });

  it('restaurar() descarta la respuesta si hubo logout mientras cargaba', () => {
    sembrar(2559, 'Pérez, Ana');

    let resultado: Persona | null | undefined;
    service.restaurar().subscribe((persona) => (resultado = persona));

    const req = http.expectOne('/api/haberes/core/persona/2559');
    olvidarLegajoActivo();
    req.flush(PERSONA);

    expect(resultado).toBeNull();
    expect(service.persona()).toBeNull();
    expect(leerLegajoActivo()).toBeNull();
  });

  it('restaurar() sin legajo guardado emite null', () => {
    let resultado: Persona | null | undefined;
    service.restaurar().subscribe((persona) => (resultado = persona));

    expect(resultado).toBeNull();
  });

  it('un descarte externo (logout/401) limpia también la copia en memoria', () => {
    service.fijar(PERSONA);

    olvidarLegajoActivo();

    let resultado: Persona | null | undefined;
    service.restaurar().subscribe((persona) => (resultado = persona));

    expect(resultado).toBeNull();
    expect(service.persona()).toBeNull();
    expect(leerLegajoActivo()).toBeNull();
  });

  it('olvidar() limpia memoria y almacenamiento', () => {
    service.fijar(PERSONA);

    service.olvidar();

    expect(service.persona()).toBeNull();
    expect(sessionStorage.getItem(LEGAJO_ACTIVO_KEY)).toBeNull();
  });

  it('ignora un payload corrupto del almacenamiento', () => {
    sessionStorage.setItem(LEGAJO_ACTIVO_KEY, '{no-json');

    expect(leerLegajoActivo()).toBeNull();
    expect(sessionStorage.getItem(LEGAJO_ACTIVO_KEY)).toBeNull();
  });

  it('olvidarLegajoActivo() no rompe si no hay nada guardado', () => {
    expect(() => olvidarLegajoActivo()).not.toThrow();
  });
});
