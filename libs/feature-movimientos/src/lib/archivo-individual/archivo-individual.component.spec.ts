import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LegajoActivoService, Persona } from '@haberes/shared-api';
import { of } from 'rxjs';

import { AcreditacionArchivoService } from '../acreditacion-archivo.service';
import { PreparacionAcreditacion } from '../movimientos.models';
import { ArchivoIndividualComponent } from './archivo-individual.component';

describe('ArchivoIndividualComponent', () => {
  let fixture: ComponentFixture<ArchivoIndividualComponent>;
  let component: ArchivoIndividualComponent;
  let serviceStub: Record<string, ReturnType<typeof vi.fn>>;
  let legajoActivoStub: Record<string, ReturnType<typeof vi.fn>>;

  const persona: Persona = {
    legajoId: 7,
    apellido: 'Pérez',
    nombre: 'Ana',
    documento: '12345678',
    estado: 1,
    dependenciaId: 1,
  };

  const preparacion: PreparacionAcreditacion = {
    anho: 2026,
    mes: 12,
    totalAcreditado: 1000,
    filas: [
      {
        legajoBancoId: 1,
        legajoId: 7,
        cbu: '0720000000000000000001',
        acreditado: 400,
        apellidoNombre: 'Pérez, Ana',
      },
    ],
    sinCbu: [],
    sinLiquidacion: [],
  };

  beforeEach(() => {
    serviceStub = {
      prepararLegajo: vi.fn().mockReturnValue(of(preparacion)),
      generar: vi.fn(),
    };
    legajoActivoStub = {
      restaurar: vi.fn().mockReturnValue(of(null)),
      fijar: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AcreditacionArchivoService, useValue: serviceStub },
        { provide: LegajoActivoService, useValue: legajoActivoStub },
      ],
    });

    fixture = TestBed.createComponent(ArchivoIndividualComponent);
    fixture.componentRef.setInput('banco', 'santander');
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('arranca en cero sin legajos agregados', () => {
    expect(component.totalSeleccionado()).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('Total a acreditar');
    expect(fixture.nativeElement.textContent).toContain('$ 0,00');
  });

  it('carga el total del período al preparar el legajo y lo limpia al cambiar de período', () => {
    component.onPersonaSeleccionada(persona);
    expect(component.totalPeriodo()).toBe(1000);

    component.onPeriodo({ anho: 2026, mes: 11 });
    expect(component.totalPeriodo()).toBeNull();
    expect(component.seleccionados().length).toBe(0);
  });

  it('acumula el total de las filas y lo descuenta al quitar', () => {
    component.persona.set(persona);
    component.cbuSeleccionado.set('0720000000000000000001');
    component.acreditado.set(1000.5);
    component.agregar();

    component.cbuSeleccionado.set('0720000000000000000002');
    component.acreditado.set(500.25);
    component.agregar();

    expect(component.seleccionados().length).toBe(2);
    expect(component.totalSeleccionado()).toBe(1500.75);

    component.quitar(0);
    expect(component.totalSeleccionado()).toBe(500.25);
  });

  it('suma en centavos para no arrastrar residuo de punto flotante', () => {
    component.seleccionados.set([
      {
        legajoId: 1,
        cbu: '0720000000000000000001',
        acreditado: 0.1,
        apellidoNombre: 'Uno, Persona',
      },
      {
        legajoId: 2,
        cbu: '0720000000000000000002',
        acreditado: 0.2,
        apellidoNombre: 'Dos, Persona',
      },
    ]);

    expect(component.totalSeleccionado()).toBe(0.3);
  });

  it('muestra el total en el encabezado y en el pie de la tabla', () => {
    component.seleccionados.set([
      {
        legajoId: 1,
        cbu: '0720000000000000000001',
        acreditado: 1000.5,
        apellidoNombre: 'Uno, Persona',
      },
      {
        legajoId: 2,
        cbu: '0720000000000000000002',
        acreditado: 500.25,
        apellidoNombre: 'Dos, Persona',
      },
    ]);
    fixture.detectChanges();

    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Legajos a acreditar (2)');
    expect(texto).toContain('Total (2 legajos)');
    expect(texto).toContain('$ 1.500,75');
  });

  it('avisa cuando hay un importe tipeado sin agregar a la lista', () => {
    component.onPersonaSeleccionada(persona);
    component.acreditado.set(500);
    expect(component.importeSinAgregar()).toBe(true);

    component.agregar();
    expect(component.importeSinAgregar()).toBe(false);
  });

  it('normaliza el importe tipeado y descarta valores no numéricos', () => {
    component.onAcreditado('');
    expect(component.acreditado()).toBeNull();

    component.onAcreditado('no-es-numero');
    expect(component.acreditado()).toBeNull();

    component.onAcreditado(12.5);
    expect(component.acreditado()).toBe(12.5);
  });

  it('rechaza importes no finitos al agregar', () => {
    component.persona.set(persona);
    component.cbuSeleccionado.set('0720000000000000000001');
    component.acreditado.set(Number.NaN);

    component.agregar();

    expect(component.seleccionados().length).toBe(0);
    expect(component.error()).toContain('mayor a cero');
  });
});
