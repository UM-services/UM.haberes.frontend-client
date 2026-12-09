import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { mensajeDeError, LegajoActivoService, Persona } from '@haberes/shared-api';
import { PersonaExactaComponent, PersonaSearchComponent } from '@haberes/ui-layout';

import {
  ReciboEmitido,
  TIPOS_RECIBO,
  mesAnterior,
  mesSiguiente,
  textoPeriodo,
} from './recibo.models';
import { ReciboService } from './recibo.service';

/**
 * Emisión individual del recibo. Genera el snapshot en el core y descarga el PDF
 * del servicio de reportes. Es una opción nueva; el “bono” existente no se toca.
 */
@Component({
  selector: 'haberes-recibo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, FormsModule, PersonaSearchComponent, PersonaExactaComponent],
  templateUrl: './recibo.component.html',
})
export class ReciboComponent implements OnInit {
  private readonly service = inject(ReciboService);
  private readonly legajoActivo = inject(LegajoActivoService);

  readonly tipos = TIPOS_RECIBO;
  readonly anho = signal(new Date().getFullYear());
  readonly mes = signal(new Date().getMonth() + 1);
  readonly tipo = signal('MENSUAL');
  readonly persona = signal<Persona | null>(null);
  readonly recibo = signal<ReciboEmitido | null>(null);
  readonly emitiendo = signal(false);
  readonly descargando = signal(false);
  readonly error = signal('');
  readonly mensaje = signal('');

  ngOnInit(): void {
    this.legajoActivo.restaurar().subscribe((persona) => {
      if (persona) {
        this.persona.set(persona);
      }
    });
  }

  get periodoTexto(): string {
    return textoPeriodo(this.anho(), this.mes());
  }

  onPersonaSeleccionada(persona: Persona | null): void {
    this.persona.set(persona);
    this.recibo.set(null);
    this.error.set('');
    this.mensaje.set('');
    if (persona) {
      this.legajoActivo.fijar(persona);
    }
  }

  cambiarMes(incremento: number): void {
    const siguiente = incremento > 0
      ? mesSiguiente(this.anho(), this.mes())
      : mesAnterior(this.anho(), this.mes());
    this.anho.set(siguiente.anho);
    this.mes.set(siguiente.mes);
    this.recibo.set(null);
    this.error.set('');
    this.mensaje.set('');
  }

  emitir(): void {
    const persona = this.persona();
    if (!persona) {
      this.error.set('Seleccione una persona antes de emitir el recibo.');
      return;
    }
    this.emitiendo.set(true);
    this.error.set('');
    this.mensaje.set('');
    this.service.emitir(this.anho(), this.mes(), persona.legajoId, this.tipo()).subscribe({
      next: (recibo) => {
        this.recibo.set(recibo);
        this.emitiendo.set(false);
        this.mensaje.set(`Recibo ${recibo.numero} emitido correctamente.`);
      },
      error: (err) => {
        this.emitiendo.set(false);
        this.recibo.set(null);
        this.error.set(mensajeDeError(err, 'No se pudo emitir el recibo'));
      },
    });
  }

  descargar(): void {
    const recibo = this.recibo();
    if (!recibo) {
      return;
    }
    this.descargando.set(true);
    this.error.set('');
    this.service.pdf(recibo.reciboId).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = `recibo-${recibo.numero}.pdf`;
        enlace.click();
        URL.revokeObjectURL(url);
        this.descargando.set(false);
      },
      error: (err) => {
        this.descargando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudo descargar el PDF del recibo'));
      },
    });
  }
}
