import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LegajoActivoService, Persona, mensajeDeError } from '@haberes/shared-api';
import { PersonaExactaComponent, PersonaSearchComponent } from '@haberes/ui-layout';

import { descargarBlob } from '../shared/descarga-archivo';
import { LibroSueldosDigitalService } from './libro-sueldos-digital.service';

/**
 * Libro Sueldos Digital (legacy: `frmGenLSD.frm`).
 *
 * Arma un grupo de legajos y genera el ZIP del Libro de Sueldos Digital del período. “Generar
 * todos” envía una lista vacía, que el backend interpreta como todos los liquidados.
 */
@Component({
  selector: 'haberes-libro-sueldos-digital',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, FormsModule, PersonaSearchComponent, PersonaExactaComponent],
  templateUrl: './libro-sueldos-digital.component.html'
})
export class LibroSueldosDigitalComponent {
  private readonly service = inject(LibroSueldosDigitalService);
  private readonly legajoActivo = inject(LegajoActivoService);

  readonly anho = signal(new Date().getFullYear());
  readonly mes = signal(new Date().getMonth() + 1);

  readonly persona = signal<Persona | null>(null);
  readonly grupo = signal<Persona[]>([]);

  readonly generandoGrupo = signal(false);
  readonly generandoTodos = signal(false);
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

  readonly puedeAgregar = computed(() => {
    const persona = this.persona();
    return persona !== null && !this.estaEnGrupo(persona.legajoId);
  });

  constructor() {
    this.legajoActivo.restaurar().subscribe((persona) => {
      if (persona) {
        this.persona.set(persona);
      }
    });
  }

  onPersonaSeleccionada(persona: Persona | null): void {
    this.persona.set(persona);
    this.error.set(null);
    if (persona) {
      this.legajoActivo.fijar(persona);
    }
  }

  agregar(): void {
    const persona = this.persona();
    if (!persona || this.estaEnGrupo(persona.legajoId)) {
      return;
    }
    this.grupo.update((grupo) => [...grupo, persona]);
    this.error.set(null);
  }

  eliminar(legajoId: number): void {
    this.grupo.update((grupo) => grupo.filter((persona) => persona.legajoId !== legajoId));
  }

  estaEnGrupo(legajoId: number): boolean {
    return this.grupo().some((persona) => persona.legajoId === legajoId);
  }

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

  generarGrupo(): void {
    if (this.generandoGrupo() || this.generandoTodos()) {
      return;
    }
    const grupo = this.grupo();
    if (grupo.length === 0) {
      this.error.set('Agregue al menos un legajo para generar el grupo.');
      return;
    }
    this.generar(grupo.map((persona) => persona.legajoId), 'grupo');
  }

  generarTodos(): void {
    if (this.generandoGrupo() || this.generandoTodos()) {
      return;
    }
    this.generar([], 'todos');
  }

  private generar(legajoIds: number[], modo: 'grupo' | 'todos'): void {
    if (!this.validarPeriodo()) {
      return;
    }
    const flag = modo === 'grupo' ? this.generandoGrupo : this.generandoTodos;
    flag.set(true);
    this.error.set(null);

    this.service.generar(this.anho(), this.mes(), legajoIds).subscribe({
      next: (blob) => {
        descargarBlob(blob, `libro-sueldos-${this.anho()}-${this.mesDosDigitos()}.zip`);
        flag.set(false);
      },
      error: (error: unknown) => {
        this.error.set(mensajeDeError(error, 'No se pudo generar el Libro de Sueldos Digital.'));
        flag.set(false);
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
