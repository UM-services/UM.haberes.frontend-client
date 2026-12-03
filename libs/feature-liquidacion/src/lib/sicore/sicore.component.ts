import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { mensajeDeError } from '@haberes/shared-api';

import { descargarBase64 } from '../shared/descarga-archivo';
import { AfipResponse, VARIANTES_AFIP, VarianteAfip } from './sicore.models';
import { SicoreService } from './sicore.service';

/**
 * Generación de archivos AFIP (legacy: `frmGenSICORE.frm`).
 *
 * Tres salidas independientes: SICORE, Registral Docente y Registral No Docente. El backend
 * arma el TXT y lo devuelve en Base64; la pantalla sólo elige período/variante y descarga.
 */
@Component({
  selector: 'haberes-sicore',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, FormsModule],
  templateUrl: './sicore.component.html'
})
export class SicoreComponent {
  private readonly service = inject(SicoreService);

  readonly anho = signal(new Date().getFullYear());
  readonly mes = signal(new Date().getMonth() + 1);
  readonly variante = signal<VarianteAfip>('sicore');

  readonly generando = signal(false);
  readonly error = signal<string | null>(null);
  readonly resultado = signal<AfipResponse | null>(null);

  readonly variantes = VARIANTES_AFIP;

  readonly periodoTexto = computed(
    () => `${String(this.mes()).padStart(2, '0')}/${this.anho()}`
  );

  readonly periodoValido = computed(() => {
    const anho = this.anho();
    const mes = this.mes();
    return (
      Number.isInteger(anho) &&
      anho >= 2000 &&
      anho <= 2100 &&
      Number.isInteger(mes) &&
      mes >= 1 &&
      mes <= 12
    );
  });

  irAnterior(): void {
    this.cambiarMes(-1);
  }

  irSiguiente(): void {
    this.cambiarMes(1);
  }

  cambiarMes(delta: number): void {
    const mes = this.mes() + delta;
    if (mes < 1) {
      this.mes.set(12);
      this.anho.set(this.anho() - 1);
    } else if (mes > 12) {
      this.mes.set(1);
      this.anho.set(this.anho() + 1);
    } else {
      this.mes.set(mes);
    }
    this.periodoCambiado();
  }

  seleccionarVariante(variante: VarianteAfip): void {
    this.variante.set(variante);
    this.periodoCambiado();
  }

  periodoCambiado(): void {
    this.resultado.set(null);
    this.error.set(null);
  }

  generar(): void {
    if (this.generando()) {
      return;
    }
    if (!this.periodoValido()) {
      this.error.set('El período debe tener un año entre 2000 y 2100 y un mes entre 1 y 12.');
      return;
    }

    this.generando.set(true);
    this.error.set(null);
    this.resultado.set(null);

    this.service.generar(this.anho(), this.mes(), this.variante()).subscribe({
      next: (respuesta) => {
        this.resultado.set(respuesta);
        if (respuesta.cantidadRegistros > 0) {
          descargarBase64(respuesta.contenido, respuesta.nombreArchivo);
        }
        this.generando.set(false);
      },
      error: (error: unknown) => {
        this.error.set(
          mensajeDeError(error, 'No se pudo generar el archivo AFIP del período.')
        );
        this.generando.set(false);
      }
    });
  }

  descargarDeNuevo(): void {
    const resultado = this.resultado();
    if (resultado) {
      descargarBase64(resultado.contenido, resultado.nombreArchivo);
    }
  }
}
