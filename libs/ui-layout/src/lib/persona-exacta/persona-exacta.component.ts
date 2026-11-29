import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Persona, PersonaSearchService, mensajeDeError } from '@haberes/shared-api';

let personaExactaSecuencial = 0;

/**
 * Campos exactos de Legajo y Documento para todas las pantallas que trabajan
 * sobre una persona. Se usa junto al buscador estándar `ui-persona-search`:
 * los tres caminos (apellido/nombre, legajo, documento) deben emitir al mismo
 * funnel de la pantalla.
 *
 * - Legajo: ENTER o blur → GET /persona/{legajoId}.
 * - Documento: ENTER o blur → GET /persona/documento/{documento}.
 * - Éxito: emite `(seleccionada)` con la persona completa del core.
 * - Error: conserva lo tipeado, muestra el mensaje inline (respeta el
 *   `detail`/`message` del core) y emite `(errorBusqueda)` para el banner de la pantalla.
 */
@Component({
  selector: 'ui-persona-exacta',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label [attr.for]="legajoInputId" class="um-label">{{ labelLegajo }}</label>
        <input
          [id]="legajoInputId"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          class="um-input font-mono tabular-nums"
          [placeholder]="placeholderLegajo"
          [ngModel]="legajoTexto()"
          (ngModelChange)="onLegajo($event)"
          (keyup.enter)="buscarPorLegajo()"
          (blur)="buscarPorLegajo()"
        />
      </div>

      <div>
        <label [attr.for]="documentoInputId" class="um-label">{{ labelDocumento }}</label>
        <input
          [id]="documentoInputId"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          class="um-input font-mono tabular-nums"
          [placeholder]="placeholderDocumento"
          [ngModel]="documentoTexto()"
          (ngModelChange)="onDocumento($event)"
          (keyup.enter)="buscarPorDocumento()"
          (blur)="buscarPorDocumento()"
        />
      </div>
    </div>

    @if (mensajeError()) {
      <p class="mt-1.5 text-[11px] font-medium text-rose-700" role="alert">{{ mensajeError() }}</p>
    }
  `,
})
export class PersonaExactaComponent {
  private readonly personas = inject(PersonaSearchService);
  private readonly secuencial = ++personaExactaSecuencial;

  readonly legajoInputId = `ui-persona-exacta-legajo-${this.secuencial}`;
  readonly documentoInputId = `ui-persona-exacta-documento-${this.secuencial}`;

  /** Rótulo del campo Legajo. */
  @Input() labelLegajo = 'Legajo';

  /** Rótulo del campo Documento. */
  @Input() labelDocumento = 'Documento';

  @Input() placeholderLegajo = 'Legajo + ENTER';
  @Input() placeholderDocumento = 'DNI + ENTER';

  /**
   * Persona en pantalla. Sincroniza ambos campos con la persona elegida por el
   * buscador, por legajo, por documento o restaurada como legajo activo. La
   * sincronización programática no emite selección.
   */
  @Input() set persona(valor: Persona | null | undefined) {
    const nueva = valor ?? null;
    if (nueva === this.personaActual) {
      return;
    }
    this.personaActual = nueva;
    this.legajoTexto.set(nueva ? String(nueva.legajoId) : '');
    this.documentoTexto.set(
      nueva?.documento === null || nueva?.documento === undefined ? '' : String(nueva.documento),
    );
    this.mensajeError.set(null);
  }

  /** Persona encontrada por legajo o documento. */
  @Output() seleccionada = new EventEmitter<Persona>();

  /** Mensaje de error de la búsqueda exacta, para reflejarlo en el banner de la pantalla. */
  @Output() errorBusqueda = new EventEmitter<string>();

  readonly legajoTexto = signal('');
  readonly documentoTexto = signal('');
  readonly mensajeError = signal<string | null>(null);

  /** Última persona entregada o recibida; evita repetir el GET del mismo valor. */
  private personaActual: Persona | null = null;

  /** Secuencia de búsquedas para descartar respuestas fuera de orden. */
  private solicitud = 0;

  onLegajo(valor: string): void {
    this.legajoTexto.set(valor);
    this.mensajeError.set(null);
  }

  onDocumento(valor: string): void {
    this.documentoTexto.set(valor);
    this.mensajeError.set(null);
  }

  buscarPorLegajo(): void {
    const texto = this.legajoTexto().trim();
    if (!/^\d+$/.test(texto)) {
      return;
    }
    const legajoId = Number(texto);
    if (this.personaActual?.legajoId === legajoId) {
      return;
    }
    this.buscar(
      this.personas.getPersonaByLegajo(legajoId),
      `No se encontró un legajo con el número ${texto}.`,
    );
  }

  buscarPorDocumento(): void {
    const texto = this.documentoTexto().trim();
    if (!/^\d+$/.test(texto)) {
      return;
    }
    if (String(this.personaActual?.documento ?? '') === texto) {
      return;
    }
    this.buscar(
      this.personas.getPersonaByDocumento(texto),
      `No se encontró una persona con el documento ${texto}.`,
    );
  }

  /** Resetea campos y error, sin emitir selección (lo usa la pantalla al limpiar). */
  limpiar(): void {
    this.personaActual = null;
    this.legajoTexto.set('');
    this.documentoTexto.set('');
    this.mensajeError.set(null);
  }

  private buscar(peticion: Observable<Persona>, generico: string): void {
    const secuencia = ++this.solicitud;
    peticion.subscribe({
      next: (persona) => {
        if (secuencia !== this.solicitud) {
          return;
        }
        this.personaActual = persona;
        this.legajoTexto.set(String(persona.legajoId));
        this.documentoTexto.set(
          persona.documento === null || persona.documento === undefined
            ? ''
            : String(persona.documento),
        );
        this.mensajeError.set(null);
        this.seleccionada.emit(persona);
      },
      error: (err: HttpErrorResponse) => {
        if (secuencia !== this.solicitud) {
          return;
        }
        const mensaje = mensajeDeError(err, generico);
        this.mensajeError.set(mensaje);
        this.errorBusqueda.emit(mensaje);
      },
    });
  }
}
