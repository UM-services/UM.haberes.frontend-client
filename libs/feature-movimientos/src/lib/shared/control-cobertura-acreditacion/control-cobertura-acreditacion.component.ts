import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import {
  Banco,
  ControlCoberturaAcreditacion,
  ControlFaltante,
} from '../../movimientos.models';
import { descargarCsv } from '../descarga-archivo';

/**
 * Panel de control de cobertura de acreditación. Es presentacional: el contenedor
 * (`archivo-masivo`) consulta el endpoint de solo lectura y le pasa el resultado.
 */
@Component({
  selector: 'lib-control-cobertura-acreditacion',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule],
  template: `
    <div class="um-card">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div class="um-eyebrow mb-1">Control de cobertura</div>
          <p class="max-w-3xl text-sm text-um-muted">
            Compara el total general del período contra los archivos generados y lista los
            legajos que no quedarían incluidos, con el motivo.
          </p>
        </div>
        @if (puedeConsultar()) {
          <button
            type="button"
            class="um-btn-secondary"
            [disabled]="cargando()"
            (click)="onAnalizar()"
          >
            {{ cargando() ? 'Analizando...' : 'Analizar cobertura' }}
          </button>
        }
      </div>

      @if (!puedeConsultar()) {
        <p class="mt-4 text-sm text-um-muted">
          No tenés permiso para consultar el control de cobertura.
        </p>
      } @else if (resultado(); as control) {
        <div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
          <div class="rounded border border-um-border p-3">
            <div class="um-eyebrow">Total general</div>
            <div class="mt-1 text-lg font-semibold tabular-nums">{{ control.totalGeneral.legajos }}</div>
            <div class="text-sm text-um-muted">{{ importe(control.totalGeneral.importe) }}</div>
          </div>
          @for (banco of control.bancos; track banco.banco) {
            <div class="rounded border border-um-border p-3">
              <div class="um-eyebrow">{{ bancoTexto(banco.banco) }}</div>
              <div class="mt-1 text-sm tabular-nums">
                Esperado: {{ banco.esperado.legajos }} · {{ importe(banco.esperado.importe) }}
              </div>
              <div class="text-sm tabular-nums text-um-muted">
                @if (banco.generado; as job) {
                  Generado: {{ job.cantidad ?? '—' }} · {{ importe(job.total) }}
                } @else {
                  Sin archivo generado
                }
              </div>
              @if (banco.diferencia.legajos !== 0 || banco.diferencia.importe !== 0) {
                <div class="mt-1 text-xs font-medium text-rose-700 tabular-nums">
                  Diferencia: {{ banco.diferencia.legajos }} · {{ importe(banco.diferencia.importe) }}
                </div>
              } @else {
                <div class="mt-1 text-xs font-medium text-emerald-700">Cobertura OK</div>
              }
            </div>
          }
        </div>

        <div
          class="mt-4 rounded border px-4 py-3 text-sm"
          [class.border-rose-300]="!control.cobertura.completa"
          [class.bg-rose-50]="!control.cobertura.completa"
          [class.text-rose-800]="!control.cobertura.completa"
          [class.border-emerald-300]="control.cobertura.completa"
          [class.bg-emerald-50]="control.cobertura.completa"
          [class.text-emerald-800]="control.cobertura.completa"
        >
          @if (control.cobertura.completa) {
            Cobertura completa: los archivos generados coinciden con el total general del período.
          } @else {
            Faltan {{ control.cobertura.diferenciaLegajos }} legajo(s) por
            {{ importe(control.cobertura.diferenciaImporte) }} respecto del total general.
            Revisá el listado de faltantes antes de generar o regularizar los CBUs.
          }
        </div>

        <div class="mt-4 overflow-x-auto">
          <div class="flex items-center justify-between gap-3">
            <div class="text-sm font-semibold text-um-text">
              Faltantes / problemas ({{ control.faltantes.length }})
            </div>
            @if (control.faltantes.length > 0) {
              <button type="button" class="um-btn-secondary" (click)="exportar(control)">
                Exportar CSV
              </button>
            }
          </div>
          @if (control.faltantes.length === 0) {
            <p class="py-4 text-sm text-um-muted">Sin faltantes detectados.</p>
          } @else {
            <table class="um-table mt-2 w-full">
              <thead>
                <tr>
                  <th>Legajo</th>
                  <th>Apellido, Nombre</th>
                  <th>Documento</th>
                  <th>Dependencia</th>
                  <th>Salida</th>
                  <th class="text-right">Importe neto</th>
                  <th>Motivo</th>
                  <th>Detalle</th>
                </tr>
              </thead>
              <tbody>
                @for (faltante of control.faltantes; track faltante.legajoId) {
                  <tr>
                    <td class="font-mono tabular-nums">{{ faltante.legajoId }}</td>
                    <td>{{ faltante.apellidoNombre }}</td>
                    <td>{{ faltante.documento ?? '—' }}</td>
                    <td>{{ faltante.dependenciaId ?? '—' }}</td>
                    <td>{{ faltante.salida ?? '—' }}</td>
                    <td class="text-right font-mono tabular-nums">{{ importe(faltante.importeNeto) }}</td>
                    <td>{{ faltante.motivo }}</td>
                    <td>{{ faltante.detalle ?? '' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>
      } @else if (!cargando()) {
        <p class="mt-4 text-sm text-um-muted">
          Presioná “Analizar cobertura” para verificar si faltan legajos respecto del total general.
        </p>
      }
    </div>
  `,
})
export class ControlCoberturaAcreditacionComponent {
  readonly resultado = input<ControlCoberturaAcreditacion | null>(null);
  readonly cargando = input(false);
  readonly puedeConsultar = input(true);
  readonly analizar = output<void>();

  onAnalizar(): void {
    this.analizar.emit();
  }

  importe(valor: number | null | undefined): string {
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(valor ?? 0);
  }

  bancoTexto(banco: Banco | null): string {
    return banco === 'otrosbancos' ? 'Otros Bancos' : 'Santander';
  }

  exportar(control: ControlCoberturaAcreditacion): void {
    const filas: string[][] = [[
      'Legajo',
      'Apellido, Nombre',
      'Documento',
      'Dependencia',
      'Salida',
      'Importe neto',
      'Motivo',
      'Detalle',
      'Banco sugerido',
    ]];
    for (const faltante of control.faltantes) {
      filas.push(this.filaCsv(faltante));
    }
    descargarCsv(filas, `faltantes-acreditacion-${control.anho}-${control.mes}.csv`);
  }

  private filaCsv(faltante: ControlFaltante): string[] {
    return [
      String(faltante.legajoId),
      faltante.apellidoNombre ?? '',
      faltante.documento ?? '',
      faltante.dependenciaId == null ? '' : String(faltante.dependenciaId),
      faltante.salida ?? '',
      faltante.importeNeto == null ? '' : Number(faltante.importeNeto).toFixed(2),
      faltante.motivo ?? '',
      faltante.detalle ?? '',
      faltante.bancoSugerido ?? '',
    ];
  }
}
