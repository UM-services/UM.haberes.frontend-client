import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ControlCoberturaAcreditacion } from '../../movimientos.models';
import { ControlCoberturaAcreditacionComponent } from './control-cobertura-acreditacion.component';

describe('ControlCoberturaAcreditacionComponent', () => {
  let fixture: ComponentFixture<ControlCoberturaAcreditacionComponent>;
  let component: ControlCoberturaAcreditacionComponent;

  const control: ControlCoberturaAcreditacion = {
    anho: 2026,
    mes: 12,
    filtros: { salida: 'T', dependenciaId: 0, codigoId: 0, cci: true, fechaPago: '2026-12-18' },
    totalGeneral: { legajos: 2011, importe: 2738108250 },
    totalExcluidos: { legajos: 0, importe: 0 },
    cobertura: { completa: false, diferenciaLegajos: 1, diferenciaImporte: 440285 },
    bancos: [
      {
        banco: 'santander',
        esperado: { legajos: 1468, importe: 1911559512.05 },
        generado: {
          jobId: 'job-s',
          estado: 'COMPLETADO',
          completo: true,
          cantidad: 1468,
          total: 1911559512.05,
          fechaPago: '2026-12-18',
          finalizado: '2026-12-18T16:03:28',
          nombreArchivo: 'santander-2026-12.txt',
        },
        diferencia: { legajos: 0, importe: 0 },
      },
      {
        banco: 'otrosbancos',
        esperado: { legajos: 581, importe: 826108452.95 },
        generado: null,
        diferencia: { legajos: 581, importe: 826108452.95 },
      },
    ],
    faltantes: [
      {
        legajoId: 6191,
        apellidoNombre: 'SANFURGO, Franco Nicolás',
        documento: '40595504',
        dependenciaId: 90,
        salida: 'D',
        importeNeto: 440285,
        motivo: 'Sin CBU',
        detalle: 'Sin CBU en 2026/12 ni historial en legajo_banco',
        bancoSugerido: null,
      },
    ],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ControlCoberturaAcreditacionComponent] });
    fixture = TestBed.createComponent(ControlCoberturaAcreditacionComponent);
    component = fixture.componentInstance;
  });

  it('muestra la alerta, los bancos y el faltante sin CBU', () => {
    fixture.componentRef.setInput('resultado', control);
    fixture.detectChanges();

    const texto = fixture.nativeElement.textContent;
    expect(texto).toContain('Faltan 1 legajo');
    expect(texto).toContain('Santander');
    expect(texto).toContain('Otros Bancos');
    expect(texto).toContain('6191');
    expect(texto).toContain('Sin CBU');
    expect(texto).toContain('Exportar CSV');
  });

  it('emite la acción de analizar cuando se presiona el botón', () => {
    let emitido = false;
    component.analizar.subscribe(() => (emitido = true));
    fixture.componentRef.setInput('resultado', null);
    fixture.detectChanges();

    const boton = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    boton.click();

    expect(emitido).toBe(true);
  });
});
