import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { mensajeDeError } from '@haberes/shared-api';

import { descargarBlob } from '../shared/descarga-archivo';
import { PlanillaNoDocentesService } from './planilla-no-docentes.service';

/**
 * Planilla No Docentes (legacy: `frmPlNoDocentes.frm`).
 *
 * Dos descargas XLSX del período: categorías y códigos del personal no docente.
 * No hay grilla ni cálculo en el cliente.
 */
@Component({
  selector: 'haberes-planilla-no-docentes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, FormsModule],
  templateUrl: './planilla-no-docentes.component.html'
})
export class PlanillaNoDocentesComponent {
  private readonly service = inject(PlanillaNoDocentesService);

  readonly anho = signal(new Date().getFullYear());
  readonly mes = signal(new Date().getMonth() + 1);

  readonly cargandoCategorias = signal(false);
  readonly cargandoCodigos = signal(false);
  readonly error = signal<string | null>(null);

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

  periodoCambiado(): void {
    this.error.set(null);
  }

  descargarCategorias(): void {
    if (this.cargandoCategorias()) {
      return;
    }
    if (!this.validarPeriodo()) {
      return;
    }
    this.cargandoCategorias.set(true);
    this.error.set(null);
    this.service.descargarCategorias(this.anho(), this.mes()).subscribe({
      next: (blob) => {
        descargarBlob(blob, `categorias-no-docentes-${this.anho()}-${this.mesDosDigitos()}.xlsx`);
        this.cargandoCategorias.set(false);
      },
      error: (error: unknown) => {
        this.error.set(mensajeDeError(error, 'No se pudo descargar la planilla de categorías.'));
        this.cargandoCategorias.set(false);
      }
    });
  }

  descargarCodigos(): void {
    if (this.cargandoCodigos()) {
      return;
    }
    if (!this.validarPeriodo()) {
      return;
    }
    this.cargandoCodigos.set(true);
    this.error.set(null);
    this.service.descargarCodigos(this.anho(), this.mes()).subscribe({
      next: (blob) => {
        descargarBlob(blob, `codigos-no-docentes-${this.anho()}-${this.mesDosDigitos()}.xlsx`);
        this.cargandoCodigos.set(false);
      },
      error: (error: unknown) => {
        this.error.set(mensajeDeError(error, 'No se pudo descargar la planilla de códigos.'));
        this.cargandoCodigos.set(false);
      }
    });
  }

  private validarPeriodo(): boolean {
    if (!this.periodoValido()) {
      this.error.set('El período debe tener un año entre 2000 y 2100 y un mes entre 1 y 12.');
      return false;
    }
    return true;
  }

  private mesDosDigitos(): string {
    return String(this.mes()).padStart(2, '0');
  }
}
