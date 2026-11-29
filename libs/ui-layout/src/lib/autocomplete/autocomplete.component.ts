import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  Output,
  QueryList,
  SimpleChanges,
  ViewChild,
  ViewChildren,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OverlayModule } from '@angular/cdk/overlay';
import type { ConnectedPosition } from '@angular/cdk/overlay';
import { Subject, debounce, distinctUntilChanged, timer } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

let autocompleteSecuencial = 0;

/** Una opción del panel de autocompletado. */
export interface OpcionAutocomplete {
  /** Identificador estable para el `track` y para que el padre resuelva la fila original. */
  id: string | number;
  /** Texto principal (lo que el usuario busca). Se muestra truncado a la izquierda. */
  etiqueta: string;
  /** Texto secundario opcional, alineado a la derecha (descripción o clave). */
  detalle?: string;
  /** Renderiza la etiqueta en monoespaciado (códigos, legajos, importes). */
  monoEtiqueta?: boolean;
  /** Renderiza el detalle en monoespaciado (códigos, legajos). */
  monoDetalle?: boolean;
}

/**
 * Campo de búsqueda con panel de opciones en overlay.
 *
 * El panel se renderiza en el `OverlayContainer` del CDK, fuera del DOM de la pantalla. Eso es
 * lo que evita la clase de defecto que tenía el buscador de códigos de Liquidación Individual:
 * un `overflow-hidden` en una tarjeta ancestro recortaba el `position: absolute` a ~20 px.
 * No volver a implementar buscadores con `absolute` dentro de tarjetas: usar este componente.
 *
 * Contrato:
 *  - el componente no hace HTTP: el padre resuelve `[opciones]` y avisa `[cargando]`;
 *  - `(escrito)` emite en cada tecla (para invalidar selecciones);
 *  - `(buscar)` emite con debounce y sólo desde `[minCaracteres]` (para consultar);
 *  - `(seleccionada)` entrega la opción elegida y el componente escribe `[formatear]` en el campo.
 */
@Component({
  selector: 'ui-autocomplete',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, FormsModule, OverlayModule],
  template: `
    <div class="relative">
      <label [attr.for]="inputId" class="um-label">{{ label }}</label>
      <input
        #origen="cdkOverlayOrigin"
        cdkOverlayOrigin
        [id]="inputId"
        type="text"
        class="um-input"
        autocomplete="off"
        role="combobox"
        aria-autocomplete="list"
        [attr.aria-expanded]="panelAbierto()"
        [attr.aria-controls]="listId"
        [attr.aria-activedescendant]="indiceActivo() >= 0 ? opcionId(indiceActivo()) : null"
        [placeholder]="placeholder"
        [ngModel]="termino()"
        (ngModelChange)="onTermino($event)"
        (keydown)="onTecla($event)"
        (blur)="cerrar()"
      />
    </div>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origen"
      [cdkConnectedOverlayOpen]="panelAbierto()"
      [cdkConnectedOverlayPositions]="posiciones"
      [cdkConnectedOverlayWidth]="anchoPanel()"
      [cdkConnectedOverlayViewportMargin]="6"
      [cdkConnectedOverlayPush]="true"
      (attach)="ajustarAncho()"
      (overlayOutsideClick)="cerrar()"
    >
      <div
        class="overflow-hidden rounded border border-um-border bg-white shadow-lg"
        [style.max-width.px]="anchoMaximo || null"
      >
        <ul
          [id]="listId"
          role="listbox"
          [attr.aria-label]="label"
          class="overflow-y-auto p-1"
          [style.max-height.px]="maxAlto"
        >
          @if (cargando) {
            <li class="px-3.5 py-2 text-xs italic text-um-muted">{{ buscandoLabel }}</li>
          } @else if (!opciones.length) {
            <li class="px-3.5 py-2 text-xs italic text-um-muted">{{ vacioLabel }}</li>
          }
          @for (opcion of opciones; track opcion.id; let i = $index) {
            <li
              #opcionItem
              [id]="opcionId(i)"
              role="option"
              tabindex="-1"
              [attr.aria-selected]="indiceActivo() === i"
              (mousedown)="$event.preventDefault()"
              (click)="elegir(opcion)"
              (keydown.enter)="elegir(opcion)"
              (mousemove)="indiceActivo.set(i)"
              class="flex cursor-pointer items-center gap-2 rounded px-3.5 py-2 text-xs transition-colors"
              [class.bg-um-selected]="indiceActivo() === i"
            >
              <span
                class="min-w-0 truncate font-semibold"
                [class.font-mono]="opcion.monoEtiqueta"
                [class.tabular-nums]="opcion.monoEtiqueta"
                [class.text-um-primary]="indiceActivo() === i"
                [title]="opcion.etiqueta"
              >{{ opcion.etiqueta }}</span>
              @if (opcion.detalle) {
                <span
                  class="min-w-0 flex-1 truncate text-xs text-um-muted"
                  [class.font-mono]="opcion.monoDetalle"
                  [class.tabular-nums]="opcion.monoDetalle"
                  [title]="opcion.detalle"
                >{{ opcion.detalle }}</span>
              }
            </li>
          }
        </ul>
      </div>
    </ng-template>
  `
})
export class UiAutocompleteComponent implements OnChanges {
  /** Rótulo del campo. */
  @Input() label = '';

  @Input() placeholder = '';

  /** Texto del panel mientras el padre consulta. */
  @Input() buscandoLabel = 'Buscando...';

  /** Texto del panel cuando la consulta terminó sin coincidencias. */
  @Input() vacioLabel = 'Sin coincidencias';

  /** Caracteres mínimos para disparar `(buscar)`. Por debajo, el panel se cierra. */
  @Input() minCaracteres = 1;

  /** Espera antes de emitir `(buscar)`; se lee por emisión, así respeta cambios en runtime. */
  @Input() debounceMs = 250;

  /** Alto máximo del panel en píxeles (320 ≈ 10 filas). */
  @Input() maxAlto = 320;

  /**
   * Ancho mínimo del panel en píxeles. El panel nunca es más angosto que el input;
   * este valor permite que se extienda a la derecha para mostrar descripciones largas.
   */
  @Input() anchoMinimo = 320;

  /** Ancho máximo del panel en píxeles (0 = sin tope). */
  @Input() anchoMaximo = 560;

  /** Opciones ya resueltas por el padre. */
  @Input() opciones: OpcionAutocomplete[] = [];

  /** El padre está consultando: el panel muestra `buscandoLabel`. */
  @Input() cargando = false;

  /** Texto externo a mostrar (preselección del padre). No dispara búsqueda. */
  @Input() set texto(valor: string | null | undefined) {
    const nuevo = valor ?? '';
    if (nuevo === this.termino()) {
      return;
    }
    this.termino.set(nuevo);
    this.cerrar();
  }

  /** Cómo se escribe la opción elegida en el campo. Por defecto, su etiqueta. */
  @Input() formatear: (opcion: OpcionAutocomplete) => string = (opcion) => opcion.etiqueta;

  /** Emite en cada tecla, antes del debounce (para invalidar una selección previa). */
  @Output() escrito = new EventEmitter<string>();

  /** Emite con debounce cuando el término alcanza `minCaracteres` (o vacío al bajar del mínimo). */
  @Output() buscar = new EventEmitter<string>();

  /** Emite la opción elegida (mouse o teclado). */
  @Output() seleccionada = new EventEmitter<OpcionAutocomplete>();

  readonly inputId = `ui-autocomplete-${++autocompleteSecuencial}`;
  readonly listId = `${this.inputId}-lista`;

  readonly posiciones: ConnectedPosition[] = [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 }
  ];

  termino = signal('');
  panelAbierto = signal(false);
  indiceActivo = signal(-1);

  /** Ancho efectivo del panel, calculado al abrir y en cada resize. */
  anchoPanel = signal(0);

  @ViewChild('origen', { read: ElementRef }) private origen?: ElementRef<HTMLElement>;

  @ViewChildren('opcionItem') private opcionItems?: QueryList<ElementRef<HTMLElement>>;

  private readonly peticiones = new Subject<string>();

  constructor() {
    this.peticiones
      .pipe(debounce(() => timer(this.debounceMs)), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((termino) => this.buscar.emit(termino));
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['opciones'] || changes['cargando']) {
      this.indiceActivo.set(-1);
    }
  }

  onTermino(valor: string): void {
    this.termino.set(valor);
    this.indiceActivo.set(-1);
    this.escrito.emit(valor);

    const limpio = valor.trim();
    if (limpio.length < this.minCaracteres) {
      this.cerrar();
      this.peticiones.next('');
      return;
    }
    this.ajustarAncho();
    this.panelAbierto.set(true);
    this.peticiones.next(limpio);
  }

  /**
   * Ancho del panel: nunca menor que el input, al menos `anchoMinimo`, como máximo
   * `anchoMaximo` y siempre dentro del viewport. Se recalcula al abrir y al redimensionar.
   */
  ajustarAncho(): void {
    const anchoInput = this.origen?.nativeElement.getBoundingClientRect().width ?? 0;
    const disponible = Math.max(240, window.innerWidth - 16);
    const deseado = Math.max(anchoInput, this.anchoMinimo, 240);
    const tope = this.anchoMaximo > 0 ? Math.min(this.anchoMaximo, disponible) : disponible;
    this.anchoPanel.set(Math.round(Math.min(deseado, tope)));
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.panelAbierto()) {
      this.ajustarAncho();
    }
  }

  onTecla(event: KeyboardEvent): void {
    if (event.key === 'Escape' || event.key === 'Tab') {
      this.cerrar();
      return;
    }
    const total = this.opciones.length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (total === 0) {
        return;
      }
      this.panelAbierto.set(true);
      this.indiceActivo.set(Math.min(this.indiceActivo() + 1, total - 1));
      this.desplazarActivo();
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (total === 0) {
        return;
      }
      this.panelAbierto.set(true);
      this.indiceActivo.set(Math.max(this.indiceActivo() - 1, 0));
      this.desplazarActivo();
      return;
    }
    if (event.key === 'Enter') {
      const indice = this.indiceActivo();
      if (this.panelAbierto() && indice >= 0 && indice < total) {
        event.preventDefault();
        this.elegir(this.opciones[indice]);
      }
    }
  }

  elegir(opcion: OpcionAutocomplete): void {
    this.termino.set(this.formatear(opcion));
    this.cerrar();
    this.seleccionada.emit(opcion);
  }

  /** Resetea campo, panel y opciones sin emitir selección (reset del formulario padre). */
  limpiar(): void {
    this.termino.set('');
    this.cerrar();
  }

  cerrar(): void {
    this.panelAbierto.set(false);
    this.indiceActivo.set(-1);
  }

  opcionId(indice: number): string {
    return `${this.listId}-opcion-${indice}`;
  }

  private desplazarActivo(): void {
    const indice = this.indiceActivo();
    if (indice < 0) {
      return;
    }
    // El panel puede abrirse en este mismo ciclo: esperar al render antes de medir.
    setTimeout(() => this.opcionItems?.get(indice)?.nativeElement.scrollIntoView?.({ block: 'nearest' }));
  }
}
