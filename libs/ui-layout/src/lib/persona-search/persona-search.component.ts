import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  computed,
  inject,
  signal
} from '@angular/core';
import { Subject, catchError, of, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Persona, PersonaSearchService, textoPersona } from '@haberes/shared-api';

import { OpcionAutocomplete, UiAutocompleteComponent } from '../autocomplete/autocomplete.component';

/**
 * Buscador estándar de personas de todos los formularios del portal.
 *
 * Respeta la forma de buscar del sistema legacy (clsREPPersona.formSearch +
 * frmSearchREST):
 *  - la cadena se parte por espacios y cada palabra es una condición AND
 *    contra la columna `search` del core (POST /persona/search);
 *  - se busca desde el primer carácter, sin umbral mínimo (el debounce del
 *    autocompletado sólo protege el servidor);
 *  - el resultado se muestra como "Apellido, Nombre (legajo)" (textFound),
 *    ordenado por apellido/nombre y limitado a 50 por el core;
 *  - la elección es por teclado: flechas resaltan, ENTER confirma, ESC descarta
 *    (el ListBox + ENTER del modal legacy);
 *  - al elegir, la coincidencia se recarga por legajo (GET /persona/{legajoId},
 *    equivalente a findSearch → findByLegajoId) para entregar la persona
 *    completa al formulario.
 *
 * El campo, el panel, el teclado y el recorte por tarjetas viven en
 * `ui-autocomplete` (overlay del CDK): no reimplementar el pipeline ni usar
 * `absolute` dentro de tarjetas.
 */
@Component({
  selector: 'ui-persona-search',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [UiAutocompleteComponent],
  template: `
    <ui-autocomplete
      [label]="label"
      [placeholder]="placeholder"
      [buscandoLabel]="buscandoLabel"
      vacioLabel="Sin coincidencias"
      [opciones]="opciones()"
      [cargando]="buscando()"
      [texto]="termino()"
      [formatear]="formatear"
      (escrito)="onEscrito($event)"
      (buscar)="onBuscar($event)"
      (seleccionada)="onSeleccionada($event)"
    />
  `
})
export class PersonaSearchComponent {
  private readonly personas = inject(PersonaSearchService);

  /** Texto del rótulo del campo. */
  @Input() label = 'Personal';

  /** Placeholder del campo de búsqueda. */
  @Input() placeholder = 'Escriba apellido, nombre o legajo...';

  /** Texto que se muestra mientras el core responde. */
  @Input() buscandoLabel = 'Buscando...';

  /**
   * Persona en pantalla. El setter sólo actúa cuando llega un valor distinto
   * del último que este componente entregó, para que el eco del binding
   * paterno no borre el texto que el usuario está tipeando.
   */
  @Input() set persona(valor: Persona | null | undefined) {
    const nueva = valor ?? null;
    if (nueva === this.entregaActual) {
      return;
    }
    this.entregaActual = nueva;
    this.mostrar(nueva);
  }

  /** Emite la persona elegida (recargada por legajo) o null cuando se deselecciona. */
  @Output() seleccionada = new EventEmitter<Persona | null>();

  @ViewChild(UiAutocompleteComponent) autocomplete?: UiAutocompleteComponent;

  /** Texto visible del campo (también es el eco que recibe el autocompletado). */
  termino = signal('');

  resultados = signal<Persona[]>([]);
  buscando = signal(false);

  readonly opciones = computed<OpcionAutocomplete[]>(() =>
    this.resultados().map((persona) => ({
      id: persona.legajoId,
      etiqueta: textoPersona(persona),
      detalle: `(${persona.legajoId})`,
      monoDetalle: true
    }))
  );

  /** Lo que queda escrito al elegir: "Apellido, Nombre" (textFound legacy). */
  formatear = (opcion: OpcionAutocomplete): string => opcion.etiqueta;

  /** Última persona entregada al padre (o aplicada desde el padre); evita loops de binding. */
  private entregaActual: Persona | null = null;

  private readonly peticiones = new Subject<string>();

  constructor() {
    this.peticiones
      .pipe(
        switchMap((termino) =>
          termino ? this.personas.buscar(termino).pipe(catchError(() => of<Persona[]>([]))) : of<Persona[]>([])
        ),
        takeUntilDestroyed()
      )
      .subscribe((resultados) => {
        this.buscando.set(false);
        this.resultados.set(resultados);
      });
  }

  /** Cada tecla del campo: invalida la selección previa como el KeyPress del txtApeNom legacy. */
  onEscrito(valor: string): void {
    this.termino.set(valor);
    if (this.entregaActual !== null) {
      this.entregaActual = null;
      this.seleccionada.emit(null);
    }
  }

  /** Búsqueda ya debounced por `ui-autocomplete` (vacío = limpiar resultados). */
  onBuscar(termino: string): void {
    if (termino) {
      this.buscando.set(true);
    }
    this.peticiones.next(termino);
  }

  onSeleccionada(opcion: OpcionAutocomplete): void {
    const persona = this.resultados().find((candidata) => candidata.legajoId === opcion.id);
    if (!persona) {
      return;
    }
    // findSearch → findByLegajoId del legacy: se entrega la persona completa;
    // si la recarga falla, no se bloquea al usuario y se usa la coincidencia.
    this.personas
      .getPersonaByLegajo(persona.legajoId)
      .pipe(catchError(() => of(persona)))
      .subscribe((completa) => {
        this.entregaActual = completa;
        this.termino.set(textoPersona(completa));
        this.resultados.set([]);
        this.seleccionada.emit(completa);
      });
  }

  /** Resetea campo y resultados sin emitir selección (el padre al limpiar su formulario). */
  limpiar(): void {
    this.entregaActual = null;
    this.termino.set('');
    this.resultados.set([]);
    this.autocomplete?.limpiar();
  }

  private mostrar(persona: Persona | null): void {
    this.termino.set(persona ? textoPersona(persona) : '');
    this.resultados.set([]);
    this.autocomplete?.cerrar();
  }
}
