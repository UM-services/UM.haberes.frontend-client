import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AnotadorService } from './anotador.service';
import {
  agruparHistoricoAnterior,
  estadoDeAnotacion,
  etiquetaEstado,
  filtrarAnotaciones
} from './anotador.lista';
import { AnotadorRow, EstadoAnotacion, GrupoHistorial, TabAnotador } from './anotador.models';
import { AuthService, LegajoActivoService, Persona } from '@haberes/shared-api';
import { FechaPipe, PersonaExactaComponent, PersonaSearchComponent } from '@haberes/ui-layout';

/** Clases del badge de estado (semántica del design system). */
const CLASES_ESTADO: Record<EstadoAnotacion, string> = {
  pendiente: 'bg-amber-50 text-amber-800 border-amber-200',
  autorizada: 'bg-green-50 text-green-800 border-green-200',
  rechazada: 'bg-red-50 text-red-800 border-red-200'
};

@Component({
  selector: 'haberes-anotador',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, FormsModule, PersonaSearchComponent, PersonaExactaComponent, FechaPipe],
  templateUrl: './anotador.component.html'
})
export class AnotadorComponent {
  private readonly service = inject(AnotadorService);
  private readonly auth = inject(AuthService);
  private readonly legajoActivo = inject(LegajoActivoService);

  /**
   * Facultad explícita (opcional). Sin valor se toma la de la sesión; si
   * tampoco hay, la pantalla trabaja en modo global (módulo Liquidación), que
   * consulta todas las facultades y visa las anotaciones pendientes.
   */
  readonly facultadId = input<number | null>(null);

  readonly facultadEfectiva = computed<number | null>(() => this.facultadId() ?? this.auth.facultadId());
  readonly esGlobal = computed<boolean>(() => this.facultadEfectiva() === null);

  /** Encabezado de la pantalla: el módulo central visa y el de facultad registra. */
  readonly seccion = computed<string>(() => (this.esGlobal() ? 'Liquidación · Designaciones' : 'Novedades'));
  readonly titulo = computed<string>(() => (this.esGlobal() ? 'Revisar Anotador' : 'Anotador'));
  readonly ayuda = computed<string>(() =>
    this.esGlobal()
      ? 'Visado de las anotaciones y observaciones que las facultades remiten para el personal. ' +
        'Elija una novedad de la bandeja para leer su texto completo, el historial del docente y ' +
        'responderla autorizándola o rechazándola.'
      : 'Registro de anotaciones y observaciones del personal de la facultad para el período. ' +
        'Busque un legajo, revise su historial y agregue una nueva anotación para que sea visada por Liquidación.'
  );

  anho = signal<number>(new Date().getFullYear());
  mes = signal<number>(new Date().getMonth() + 1);

  pendientes = signal<AnotadorRow[]>([]);
  revisados = signal<AnotadorRow[]>([]);
  activeTab = signal<TabAnotador>('pendientes');
  isLoadingList = signal<boolean>(false);
  /** Filtro local de la bandeja (docente, legajo, facultad o texto de la novedad). */
  filtroBandeja = signal<string>('');

  readonly pendientesFiltrados = computed(() => filtrarAnotaciones(this.pendientes(), this.filtroBandeja()));
  readonly revisadosFiltrados = computed(() => filtrarAnotaciones(this.revisados(), this.filtroBandeja()));
  readonly filtrando = computed<boolean>(() => this.filtroBandeja().trim().length > 0);

  // Buscador de personas: buscador estándar del portal (ui-persona-search).
  personaSeleccionada = signal<Persona | null>(null);
  /** Novedad seleccionada en la bandeja; es la que se visa en el módulo global. */
  anotadorSeleccionado = signal<AnotadorRow | null>(null);
  /** `true` cuando el revisor decidió modificar una resolución ya registrada. */
  modoCambio = signal<boolean>(false);

  /** Legajo y secuencia de la última carga de historial (evita recargas y respuestas fuera de orden). */
  private historialLegajoId: number | null = null;
  private historialSecuencia = 0;

  historial = signal<AnotadorRow[]>([]);
  isLoadingHistory = signal<boolean>(false);

  /** Historial del período que se está revisando (el que importa para decidir). */
  readonly historialPeriodo = computed<AnotadorRow[]>(() =>
    this.historial().filter((item) => item.anho === this.anho() && item.mes === this.mes())
  );
  /** Períodos anteriores, colapsados para no mezclarlos con el período en revisión. */
  readonly historialAnterior = computed<GrupoHistorial[]>(() =>
    agruparHistoricoAnterior(this.historial(), this.anho(), this.mes())
  );

  readonly estadoSeleccion = computed<EstadoAnotacion>(() => estadoDeAnotacion(this.anotadorSeleccionado()));
  readonly seleccionRevisada = computed<boolean>(() => this.estadoSeleccion() !== 'pendiente');

  nuevaAnotacion = signal<string>('');
  respuestaVisado = signal<string>('');
  canAdd = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);
  isVisando = signal<boolean>(false);
  error = signal<string | null>(null);
  exito = signal<string | null>(null);

  // Reportes del período (equivalentes a los dos botones de impresión de VB6).
  isPrintingPendientes = signal<boolean>(false);
  isPrintingRevisados = signal<boolean>(false);

  constructor() {
    effect(() => {
      this.checkAcreditacion();
      this.revisar();
    });
    // Restaura la persona con la que se venía trabajando en otra opción.
    this.legajoActivo.restaurar().subscribe((persona) => {
      if (persona) {
        this.fijarPersona(persona);
      }
    });
  }

  checkAcreditacion() {
    this.service.getAcreditacion(this.anho(), this.mes()).subscribe({
      next: (acr) => {
        const today = new Date();
        const limite = acr.limiteNovedades ? new Date(acr.limiteNovedades) : null;
        // Si no hay limite (null), nunca expira. Si hay, verificamos que no se haya pasado.
        const isExpired = limite ? today > limite : false;
        this.canAdd.set(acr.acreditado !== 1 && !isExpired);
      },
      error: () => {
        // En VB6, si no existe el periodo (400 Bad Request), el sistema permite seguir agregando
        // porque la validacion de "limite" falla al ser nulo.
        this.canAdd.set(true);
      }
    });
  }

  // ---- Selección -----------------------------------------------------------

  /** Selección desde el buscador estándar: cambia de persona y limpia el visado en curso. */
  seleccionarPersona(persona: Persona | null) {
    if (!persona) {
      return;
    }
    this.fijarPersona(persona);
  }

  /**
   * Selección de una novedad de la bandeja: fija persona y novedad a la vez.
   * El orden importa: primero la persona (que puede limpiar la selección
   * anterior) y después la novedad elegida.
   */
  seleccionarAnotacion(item: AnotadorRow) {
    this.fijarPersona(this.personaDeNovedad(item));
    this.anotadorSeleccionado.set(item);
    this.modoCambio.set(false);
    this.respuestaVisado.set(this.esRevisada(item) ? item.respuesta ?? '' : '');
    this.error.set(null);
    this.exito.set(null);
  }

  /** Selección desde el historial del período: sólo en el módulo que visa. */
  seleccionarDesdeHistorial(item: AnotadorRow) {
    if (!this.esGlobal() || item.anho !== this.anho() || item.mes !== this.mes()) {
      return;
    }
    this.seleccionarAnotacion(item);
  }

  esSeleccionada(item: AnotadorRow): boolean {
    return this.anotadorSeleccionado()?.anotadorId === item.anotadorId;
  }

  /** Descarta la novedad en curso (y su respuesta) sin tocar la persona elegida. */
  private limpiarSeleccion() {
    this.anotadorSeleccionado.set(null);
    this.modoCambio.set(false);
    this.respuestaVisado.set('');
  }

  private fijarPersona(persona: Persona) {
    this.legajoActivo.fijar(persona);
    if (this.personaSeleccionada()?.legajoId !== persona.legajoId) {
      this.limpiarSeleccion();
      this.personaSeleccionada.set(persona);
    }
    this.loadHistorial(persona.legajoId);
  }

  // Las filas de novedades traen la persona embebida; el fallback cubre respuestas
  // incompletas y arma sólo el legajo, que es lo único que usa el flujo de selección.
  personaDeNovedad(item: AnotadorRow): Persona {
    if (item.persona) {
      return item.persona;
    }
    return { legajoId: item.legajoId, apellidoNombre: `Legajo ${item.legajoId}` } as Persona;
  }

  // ---- Estados y etiquetas -------------------------------------------------

  estadoDe(item: AnotadorRow | null | undefined): EstadoAnotacion {
    return estadoDeAnotacion(item);
  }

  etiquetaEstado(estado: EstadoAnotacion): string {
    return etiquetaEstado(estado);
  }

  clasesEstado(item: AnotadorRow): string {
    return CLASES_ESTADO[estadoDeAnotacion(item)];
  }

  esRevisada(item: AnotadorRow | null | undefined): boolean {
    return estadoDeAnotacion(item) !== 'pendiente';
  }

  nombreFacultad(item: AnotadorRow): string {
    return item.facultad?.reducido || item.facultad?.nombre || '';
  }

  // ---- Datos ---------------------------------------------------------------

  revisar() {
    // Revisar el período siempre arranca sin novedad en curso: la selección
    // anterior puede pertenecer a otra persona o a otro mes.
    this.limpiarSeleccion();

    const fid = this.facultadEfectiva();
    const global = fid === null;

    this.isLoadingList.set(true);
    const pendientes$ = global
      ? this.service.getPendientesPeriodo(this.anho(), this.mes())
      : this.service.getPendientes(fid as number, this.anho(), this.mes());
    const revisados$ = global
      ? this.service.getRevisadosPeriodo(this.anho(), this.mes())
      : this.service.getRevisados(fid as number, this.anho(), this.mes());

    pendientes$.subscribe({
      next: (data) => {
        this.pendientes.set(data);
        this.isLoadingList.set(false);
      },
      error: () => {
        this.pendientes.set([]);
        this.isLoadingList.set(false);
      }
    });

    revisados$.subscribe({
      next: (data) => this.revisados.set(data),
      error: () => this.revisados.set([])
    });

    // Releer el historial del docente visible: refleja lo que acaba de resolverse
    // o lo que cambió otro revisor. `untracked`: este método también corre dentro
    // del effect de período y no debe reaccionar al cambio de persona.
    const persona = untracked(() => this.personaSeleccionada());
    if (persona) {
      this.loadHistorial(persona.legajoId, true);
    }
  }

  loadHistorial(legajoId: number, forzar = false) {
    // Mismo legajo ya cargado: no se repite el request (evita parpadeos al
    // cambiar de novedad dentro del mismo docente).
    if (!forzar && this.historialLegajoId === legajoId) {
      return;
    }

    // Al cambiar de docente no se deja el historial del anterior a la vista.
    if (this.historialLegajoId !== legajoId) {
      this.historial.set([]);
    }

    const secuencia = ++this.historialSecuencia;
    this.isLoadingHistory.set(true);
    const fid = this.facultadEfectiva();

    this.service.getHistorial(legajoId).subscribe({
      next: (data) => {
        // Una respuesta vieja no puede pisar el historial del legajo actual.
        if (secuencia !== this.historialSecuencia) {
          return;
        }
        // En modo facultad sólo se muestra el historial de esa facultad;
        // el módulo global ve todas.
        this.historialLegajoId = legajoId;
        this.historial.set(fid === null ? data : data.filter((h) => h.facultadId === fid));
        this.isLoadingHistory.set(false);
      },
      error: () => {
        if (secuencia !== this.historialSecuencia) {
          return;
        }
        this.historial.set([]);
        this.isLoadingHistory.set(false);
      }
    });
  }

  cambiarMes(inc: number) {
    let m = this.mes() + inc;
    let a = this.anho();
    if (m > 12) { m = 1; a++; }
    if (m < 1) { m = 12; a--; }
    this.mes.set(m);
    this.anho.set(a);
    this.limpiarSeleccion();
    this.error.set(null);
    this.exito.set(null);
  }

  cambiarTab(tab: TabAnotador) {
    if (this.activeTab() === tab) {
      return;
    }
    this.activeTab.set(tab);
    this.limpiarSeleccion();
  }

  // ---- Visado --------------------------------------------------------------

  /** Pasa a edición cuando la novedad seleccionada ya tiene una resolución. */
  iniciarCambio() {
    const item = this.anotadorSeleccionado();
    if (!item) {
      return;
    }
    this.respuestaVisado.set(item.respuesta ?? '');
    this.modoCambio.set(true);
  }

  cancelarCambio() {
    const item = this.anotadorSeleccionado();
    this.modoCambio.set(false);
    this.respuestaVisado.set(item?.respuesta ?? '');
  }

  /** Autoriza o rechaza la anotación seleccionada (módulo global). */
  visar(autorizado: boolean) {
    const anotador = this.anotadorSeleccionado();
    const respuesta = this.respuestaVisado().trim();
    if (!anotador) {
      this.error.set('Elija una novedad de la bandeja.');
      return;
    }
    if (!respuesta) {
      this.error.set('Falta respuesta.');
      return;
    }

    // Re-visor: el legacy permitía cambiar una decisión; acá se pide confirmación.
    if (this.esRevisada(anotador)) {
      const anterior = this.etiquetaEstado(this.estadoDe(anotador)).toLowerCase();
      const nueva = autorizado ? 'autorizada' : 'rechazada';
      if (!window.confirm(`Esta novedad ya está ${anterior}. ¿Confirma cambiarla a ${nueva}?`)) {
        return;
      }
    }

    this.isVisando.set(true);
    this.error.set(null);
    this.exito.set(null);
    this.service.visar(anotador.anotadorId, autorizado, respuesta).subscribe({
      next: () => {
        this.isVisando.set(false);
        const persona = this.personaDeNovedad(anotador);
        const nombre = persona.apellidoNombre || `Legajo ${persona.legajoId}`;
        this.exito.set(`${nombre}: novedad ${autorizado ? 'autorizada' : 'rechazada'}.`);
        this.limpiarSeleccion();
        this.revisar();
      },
      error: () => {
        this.isVisando.set(false);
        this.error.set('No se pudo registrar el visado de la anotación.');
      }
    });
  }

  // ---- Registro (módulo de facultad) --------------------------------------

  agregarAnotacion() {
    const p = this.personaSeleccionada();
    const fid = this.auth.facultadId();
    const txt = this.nuevaAnotacion().trim();

    if (!p || !fid || !txt) return;

    this.isSubmitting.set(true);

    this.auth.currentUser$.subscribe(user => {
      // Replicando el payload exacto de makeParams de clsMODAnotador.cls
      const payload = {
        legajoId: p.legajoId,
        anho: this.anho(),
        mes: this.mes(),
        facultadId: fid,
        anotacion: txt,
        visado: 0,
        ipVisado: null,
        user: user?.apellidoNombre || user?.nombre || 'Web User',
        respuesta: null,
        autorizado: 0,
        rechazado: 0,
        rectorado: 0,
        transferido: 0
      };

      this.service.addAnotacion(payload).subscribe({
        next: () => {
          this.nuevaAnotacion.set('');
          this.revisar();
          this.isSubmitting.set(false);
        },
        error: () => {
          alert('Error al guardar la anotación');
          this.isSubmitting.set(false);
        }
      });
    }).unsubscribe();
  }

  // ---- Reportes ------------------------------------------------------------

  // Imprime las anotaciones pendientes del período (VB6: anotadorPendientes).
  imprimirPendientes() {
    const fid = this.facultadEfectiva();
    const global = fid === null;

    this.isPrintingPendientes.set(true);
    const descarga$ = global
      ? this.service.downloadPendientesPeriodoReport(this.anho(), this.mes())
      : this.service.downloadPendientesReport(fid as number, this.anho(), this.mes());
    descarga$.subscribe({
      next: (blob) => {
        this.guardarBlob(blob, `AnotadorPendientes_${fid ?? 'periodo'}_${this.anho()}_${this.mes()}.pdf`);
        this.isPrintingPendientes.set(false);
      },
      error: () => {
        this.error.set('No se pudo generar el reporte de pendientes.');
        this.isPrintingPendientes.set(false);
      }
    });
  }

  // Imprime las anotaciones autorizadas/rechazadas del período (VB6: anotadorRevisados).
  imprimirRevisados() {
    const fid = this.facultadEfectiva();
    const global = fid === null;

    this.isPrintingRevisados.set(true);
    const descarga$ = global
      ? this.service.downloadRevisadosPeriodoReport(this.anho(), this.mes())
      : this.service.downloadRevisadosReport(fid as number, this.anho(), this.mes());
    descarga$.subscribe({
      next: (blob) => {
        this.guardarBlob(blob, `AnotadorAutorizadosRechazados_${fid ?? 'periodo'}_${this.anho()}_${this.mes()}.pdf`);
        this.isPrintingRevisados.set(false);
      },
      error: () => {
        this.error.set('No se pudo generar el reporte de revisados.');
        this.isPrintingRevisados.set(false);
      }
    });
  }

  private guardarBlob(blob: Blob, nombre: string) {
    const downloadUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(downloadUrl);
    a.remove();
  }
}
