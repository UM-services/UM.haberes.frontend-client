import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { mensajeDeError } from '@haberes/shared-api';

import {
  ReciboResumen,
  mesAnterior,
  mesSiguiente,
  textoPeriodo,
} from './recibo.models';
import { ReciboService } from './recibo.service';

/** Listado de recibos emitidos del período, con descarga y registro de entrega. */
@Component({
  selector: 'haberes-recibos',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule],
  templateUrl: './recibos.component.html',
})
export class RecibosComponent implements OnInit {
  private readonly service = inject(ReciboService);

  readonly anho = signal(new Date().getFullYear());
  readonly mes = signal(new Date().getMonth() + 1);
  readonly cargando = signal(false);
  readonly error = signal('');
  readonly mensaje = signal('');
  readonly recibos = signal<ReciboResumen[]>([]);

  ngOnInit(): void {
    this.cargar();
  }

  get periodoTexto(): string {
    return textoPeriodo(this.anho(), this.mes());
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.service.listarPeriodo(this.anho(), this.mes()).subscribe({
      next: (recibos) => {
        this.recibos.set(recibos ?? []);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.recibos.set([]);
        this.error.set(mensajeDeError(err, 'No se pudieron cargar los recibos del período'));
      },
    });
  }

  cambiarMes(incremento: number): void {
    const siguiente = incremento > 0
      ? mesSiguiente(this.anho(), this.mes())
      : mesAnterior(this.anho(), this.mes());
    this.anho.set(siguiente.anho);
    this.mes.set(siguiente.mes);
    this.cargar();
  }

  descargar(recibo: ReciboResumen): void {
    this.error.set('');
    this.mensaje.set('');
    this.service.pdf(recibo.reciboId).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = `recibo-${recibo.numero}.pdf`;
        enlace.click();
        URL.revokeObjectURL(url);
        this.service.registrarEntrega(recibo.reciboId).subscribe({
          next: () => this.mensaje.set(`Entrega registrada para ${recibo.numero}.`),
          error: () => undefined,
        });
      },
      error: (err) => this.error.set(mensajeDeError(err, 'No se pudo descargar el recibo')),
    });
  }

  estadoClass(estado: string): string {
    return estado === 'EMITIDO' ? 'text-emerald-700' : 'text-um-muted';
  }
}
