import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { mensajeDeError } from '@haberes/shared-api';

import { descargarBlob } from '../shared/descarga-archivo';
import { SacService } from './sac.service';

/**
 * Generar SAC (legacy: `frmGeneraSAC.frm`).
 *
 * Simula el SAC del semestre y descarga el XLSX; la generación escribe la liquidación y pide
 * confirmación explícita, igual que el formulario original.
 */
@Component({
  selector: 'haberes-sac',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, FormsModule],
  templateUrl: './sac.component.html'
})
export class SacComponent {
  private readonly service = inject(SacService);

  readonly anho = signal(new Date().getFullYear());
  readonly semestre = signal(this.semestreActual());
  readonly adelanto = signal(false);

  readonly simulando = signal(false);
  readonly generando = signal(false);
  readonly error = signal<string | null>(null);
  readonly exito = signal<string | null>(null);

  readonly periodoValido = computed(() => {
    const anho = this.anho();
    const semestre = this.semestre();
    return (
      Number.isInteger(anho) &&
      anho >= 2000 &&
      anho <= 2100 &&
      (semestre === 1 || semestre === 2)
    );
  });

  readonly periodoTexto = computed(() => `${this.semestre()}º semestre ${this.anho()}`);

  cambiarSemestre(valor: number): void {
    this.semestre.set(valor === 2 ? 2 : 1);
    this.periodoCambiado();
  }

  cambiarAdelanto(valor: boolean): void {
    this.adelanto.set(valor);
    this.periodoCambiado();
  }

  periodoCambiado(): void {
    this.error.set(null);
    this.exito.set(null);
  }

  simular(): void {
    if (this.simulando() || this.generando()) {
      return;
    }
    if (!this.validarPeriodo()) {
      return;
    }

    this.simulando.set(true);
    this.error.set(null);
    this.exito.set(null);

    this.service.simular(this.anho(), this.semestre()).subscribe({
      next: (blob) => {
        descargarBlob(blob, `simulacion-sac-${this.anho()}-${this.semestre()}.xlsx`);
        this.simulando.set(false);
      },
      error: (error: unknown) => {
        this.error.set(mensajeDeError(error, 'No se pudo simular el SAC del período.'));
        this.simulando.set(false);
      }
    });
  }

  generar(): void {
    if (this.simulando() || this.generando()) {
      return;
    }
    if (!this.validarPeriodo()) {
      return;
    }
    const confirmado = window.confirm(
      `¿Está seguro de generar el SAC del ${this.periodoTexto()}?`
    );
    if (!confirmado) {
      return;
    }

    this.generando.set(true);
    this.error.set(null);
    this.exito.set(null);

    this.service.generar(this.anho(), this.semestre(), this.adelanto()).subscribe({
      next: () => {
        this.generando.set(false);
        this.exito.set(`Generación del SAC del ${this.periodoTexto()} terminada.`);
      },
      error: (error: unknown) => {
        this.error.set(mensajeDeError(error, 'No se pudo generar el SAC del período.'));
        this.generando.set(false);
      }
    });
  }

  private validarPeriodo(): boolean {
    if (!this.periodoValido()) {
      this.error.set('El año debe estar entre 2000 y 2100, y el semestre debe ser 1 o 2.');
      return false;
    }
    return true;
  }

  private semestreActual(): number {
    return new Date().getMonth() + 1 <= 6 ? 1 : 2;
  }
}
