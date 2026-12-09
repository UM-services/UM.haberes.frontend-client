import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { mensajeDeError } from '@haberes/shared-api';

import { ReciboLoteJob, TIPOS_RECIBO, textoPeriodo } from './recibo.models';
import { ReciboService } from './recibo.service';

/** Emisión masiva de recibos con job persistente y ZIP de PDFs. */
@Component({
  selector: 'haberes-recibo-lote',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, FormsModule],
  templateUrl: './recibo-lote.component.html',
})
export class ReciboLoteComponent implements OnDestroy {
  private readonly service = inject(ReciboService);
  private timer: ReturnType<typeof setInterval> | null = null;

  readonly tipos = TIPOS_RECIBO;
  readonly anho = signal(new Date().getFullYear());
  readonly mes = signal(new Date().getMonth() + 1);
  readonly tipo = signal('MENSUAL');
  readonly job = signal<ReciboLoteJob | null>(null);
  readonly iniciando = signal(false);
  readonly descargando = signal(false);
  readonly error = signal('');
  readonly mensaje = signal('');

  ngOnDestroy(): void {
    this.detenerPolling();
  }

  get periodoTexto(): string {
    return textoPeriodo(this.anho(), this.mes());
  }

  get porcentaje(): number {
    const job = this.job();
    if (!job || job.total === 0) {
      return 0;
    }
    return Math.min(100, Math.round((job.procesados * 100) / job.total));
  }

  get terminado(): boolean {
    const estado = this.job()?.estado;
    return estado === 'COMPLETADO' || estado === 'COMPLETADO_CON_ERRORES' || estado === 'FALLIDO';
  }

  iniciar(): void {
    if (this.job() && !this.terminado) {
      return;
    }
    this.iniciando.set(true);
    this.error.set('');
    this.mensaje.set('');
    this.service.iniciarLote(this.anho(), this.mes(), this.tipo(), []).subscribe({
      next: (job) => {
        this.job.set(job);
        this.iniciando.set(false);
        this.iniciarPolling(job.jobId);
      },
      error: (err) => {
        this.iniciando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudo iniciar la emisión del lote'));
      },
    });
  }

  reintentar(): void {
    const job = this.job();
    if (!job) {
      return;
    }
    this.error.set('');
    this.mensaje.set('');
    this.service.reintentarLote(job.jobId).subscribe({
      next: (actual) => {
        this.job.set(actual);
        this.iniciarPolling(actual.jobId);
      },
      error: (err) => this.error.set(mensajeDeError(err, 'No se pudo reintentar el lote')),
    });
  }

  descargarZip(): void {
    const job = this.job();
    if (!job) {
      return;
    }
    this.descargando.set(true);
    this.error.set('');
    this.service.zipLote(job.jobId).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = `recibos-${job.jobId}.zip`;
        enlace.click();
        URL.revokeObjectURL(url);
        this.descargando.set(false);
      },
      error: (err) => {
        this.descargando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudo descargar el ZIP del lote'));
      },
    });
  }

  private iniciarPolling(jobId: string): void {
    this.detenerPolling();
    this.timer = setInterval(() => {
      this.service.estadoLote(jobId).subscribe({
        next: (job) => {
          this.job.set(job);
          if (this.terminado) {
            this.detenerPolling();
            this.mensaje.set(`Lote finalizado: ${job.emitidos} recibos, ${job.errores} errores.`);
          }
        },
        error: () => this.detenerPolling(),
      });
    }, 1500);
  }

  private detenerPolling(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
