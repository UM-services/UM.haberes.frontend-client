import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { mensajeDeError } from '@haberes/shared-api';

import {
  Conciliacion,
  etiquetaEstado,
  mesAnterior,
  mesSiguiente,
  textoPeriodo,
} from './conciliacion.models';
import { ConciliacionService } from './conciliacion.service';

/**
 * Conciliación de contribuciones patronales contra los totales del F.931.
 *
 * Calcula por legajo con las tasas de `control_contribucion` y las bases del
 * AfipContext (las mismas del registro 04 del LSD). No persiste nada: es una
 * vista de control antes de emitir el recibo.
 */
@Component({
  selector: 'haberes-conciliacion',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [FormsModule, DecimalPipe],
  templateUrl: './conciliacion.component.html',
})
export class ConciliacionComponent implements OnInit {
  private readonly service = inject(ConciliacionService);

  readonly anho = signal(new Date().getFullYear());
  readonly mes = signal(new Date().getMonth() + 1);
  readonly cargando = signal(false);
  readonly error = signal('');
  readonly conciliacion = signal<Conciliacion | null>(null);

  ngOnInit(): void {
    this.conciliar();
  }

  get periodoTexto(): string {
    return textoPeriodo(this.anho(), this.mes());
  }

  get estado(): string {
    return etiquetaEstado(this.conciliacion()?.estado ?? 'SIN_F931');
  }

  conciliar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.service.conciliar(this.anho(), this.mes()).subscribe({
      next: (resultado) => {
        this.conciliacion.set(resultado);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.conciliacion.set(null);
        this.error.set(mensajeDeError(err, 'No se pudieron calcular las contribuciones del período'));
      },
    });
  }

  irAnterior(): void {
    const anterior = mesAnterior(this.anho(), this.mes());
    this.anho.set(anterior.anho);
    this.mes.set(anterior.mes);
    this.conciliar();
  }

  irSiguiente(): void {
    const siguiente = mesSiguiente(this.anho(), this.mes());
    this.anho.set(siguiente.anho);
    this.mes.set(siguiente.mes);
    this.conciliar();
  }

  recargarPeriodo(): void {
    this.conciliar();
  }
}
