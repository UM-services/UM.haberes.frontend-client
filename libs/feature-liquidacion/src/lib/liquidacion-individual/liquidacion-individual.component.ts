import { ChangeDetectionStrategy, Component, ViewChild, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subject, catchError, of, switchMap, take } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AuthService, LegajoActivoService, Persona, periodoTexto } from '@haberes/shared-api';
import {
  OpcionAutocomplete,
  PersonaExactaComponent,
  PersonaSearchComponent,
  UiAutocompleteComponent
} from '@haberes/ui-layout';

import { LiquidacionIndividualService } from './liquidacion-individual.service';
import {
  CodigoBusqueda,
  FichaLiquidacionIndividual,
  GrupoConcepto,
  GrupoItems,
  RESULTADOS_EXITOSOS,
  RegistroNovedadRequest,
  ResultadoProcesoResponse
} from './liquidacion-individual.models';

/**
 * Liquidación individual de un legajo y período.
 *
 * El backend concentra las reglas (bloqueo, control, elegibilidad, semántica S/N, cálculo).
 * La pantalla sólo presenta la ficha, habilita acciones estructurales y muestra el resultado
 * que devuelve cada operación.
 */
@Component({
  selector: 'haberes-liquidacion-individual',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, FormsModule, PersonaSearchComponent, PersonaExactaComponent, UiAutocompleteComponent],
  templateUrl: './liquidacion-individual.component.html'
})
export class LiquidacionIndividualComponent {
  private readonly auth = inject(AuthService);
  private readonly liquidacion = inject(LiquidacionIndividualService);
  private readonly legajoActivo = inject(LegajoActivoService);
  private readonly router = inject(Router);

  anho = signal<number>(new Date().getFullYear());
  mes = signal<number>(new Date().getMonth() + 1);

  persona = signal<Persona | null>(null);

  ficha = signal<FichaLiquidacionIndividual | null>(null);
  forzar = signal<boolean>(false);
  cargando = signal<boolean>(false);
  procesando = signal<boolean>(false);
  error = signal<string | null>(null);
  exito = signal<string | null>(null);

  codigos = signal<CodigoBusqueda[]>([]);
  buscandoCodigos = signal<boolean>(false);
  codigoSeleccionado = signal<CodigoBusqueda | null>(null);
  importeTexto = signal<string>('');
  observaciones = signal<string>('');

  /** El buscador sólo entrega la fila; el alta necesita el `CodigoBusqueda` completo. */
  readonly opcionesCodigos = computed<OpcionAutocomplete[]>(() =>
    this.codigos().map((codigo) => ({
      id: codigo.codigoId,
      etiqueta: String(codigo.codigoId),
      detalle: codigo.nombre,
      monoEtiqueta: true
    }))
  );

  /** Texto que queda en el campo al elegir ("código - nombre", igual que el legacy). */
  readonly formatearCodigo = (opcion: OpcionAutocomplete): string =>
    opcion.detalle ? `${opcion.etiqueta} - ${opcion.detalle}` : opcion.etiqueta;

  @ViewChild(UiAutocompleteComponent) codigoAutocomplete?: UiAutocompleteComponent;

  /** Consultas de códigos serializadas: el último término gana (no hay respuestas fuera de orden). */
  private readonly consultasCodigos = new Subject<string>();

  legajoSolicitante = signal<number | null>(null);

  readonly hayFicha = computed(() => this.ficha() !== null);
  readonly acciones = computed(() => this.ficha()?.acciones ?? null);

  readonly estadoTexto = computed(() => {
    const persona = this.ficha()?.persona;
    if (!persona) {
      return '—';
    }
    return `${persona.estado ?? '—'} / ${persona.liquida ?? '—'}`;
  });

  readonly antiguedadTexto = computed(() => {
    const antiguedad = this.ficha()?.antiguedad;
    if (!antiguedad) {
      return '—';
    }
    const indices = `${antiguedad.indiceDocente ?? '—'} / ${antiguedad.indiceAdministrativo ?? '—'}`;
    return `Índices: ${indices} · Docente ${this.anosMeses(antiguedad.mesesDocentes)}`
      + ` · Administrativa ${this.anosMeses(antiguedad.mesesAdministrativos)}`
      + ` · ETEC ${this.anosMeses(antiguedad.mesesEtec ?? null)}`;
  });

  private readonly gruposPorCodigo = signal<Map<number, GrupoConcepto> | null>(null);
  private gruposEnCurso = false;

  /**
   * Conceptos separados por tipo. `null` si todavía no se conoce el catálogo (se muestra la
   * tabla plana) y `[]` si la liquidación no tiene conceptos.
   */
  readonly itemsAgrupados = computed<GrupoItems[] | null>(() => {
    const catalogo = this.gruposPorCodigo();
    const ficha = this.ficha();
    if (!catalogo || catalogo.size === 0 || !ficha) {
      return null;
    }
    const liquidacion = ficha.liquidacion;
    const secciones: GrupoItems[] = [
      {
        clave: 'remunerativo',
        titulo: 'Remunerativos',
        total: liquidacion?.totalRemunerativo ?? null,
        items: []
      },
      {
        clave: 'noRemunerativo',
        titulo: 'No remunerativos',
        total: liquidacion?.totalNoRemunerativo ?? null,
        items: []
      },
      {
        clave: 'deduccion',
        titulo: 'Descuentos',
        total: liquidacion?.totalDeduccion ?? null,
        items: []
      },
      { clave: 'otro', titulo: 'Otros conceptos', total: null, items: [] }
    ];
    const porClave = new Map(secciones.map((seccion) => [seccion.clave, seccion]));
    for (const item of ficha.items) {
      const clave = catalogo.get(item.codigoId) ?? 'otro';
      // Los códigos de total (96–99) se muestran como total de cada bloque, no como concepto.
      if (clave === 'total') {
        continue;
      }
      porClave.get(clave)?.items.push(item);
    }
    return secciones.filter((seccion) => seccion.items.length > 0);
  });

  constructor() {
    this.auth.currentUser$.pipe(take(1)).subscribe((usuario) => {
      if (usuario) {
        this.legajoSolicitante.set(usuario.legajoId);
      }
    });

    // Restaura la persona con la que se venía trabajando en otra opción.
    this.legajoActivo.restaurar().subscribe((persona) => {
      if (persona) {
        this.seleccionarPersona(persona);
      }
    });

    // Sólo la última búsqueda de códigos puede escribir resultados.
    this.consultasCodigos
      .pipe(
        switchMap((termino) =>
          termino.length >= 2
            ? this.liquidacion.buscarCodigos(termino).pipe(catchError(() => of<CodigoBusqueda[]>([])))
            : of<CodigoBusqueda[]>([])
        ),
        takeUntilDestroyed()
      )
      .subscribe((codigos) => {
        this.codigos.set(codigos);
        this.buscandoCodigos.set(false);
      });
  }

  onPersonaSeleccionada(persona: Persona | null): void {
    if (persona) {
      this.seleccionarPersona(persona);
      return;
    }
    this.persona.set(null);
    this.ficha.set(null);
    this.error.set(null);
  }

  seleccionarPersona(persona: Persona): void {
    this.legajoActivo.fijar(persona);
    this.persona.set(persona);
    this.ficha.set(null);
    this.error.set(null);
    this.exito.set(null);
    this.cargarFicha();
  }

  cambiarMes(incremento: number): void {
    let mes = this.mes() + incremento;
    let anho = this.anho();
    if (mes > 12) {
      mes = 1;
      anho++;
    }
    if (mes < 1) {
      mes = 12;
      anho--;
    }
    this.mes.set(mes);
    this.anho.set(anho);
    if (this.persona()) {
      this.cargarFicha(true);
    }
  }

  cargarFicha(limpiarMensajes = false): void {
    const persona = this.persona();
    if (!persona) {
      return;
    }
    if (limpiarMensajes) {
      this.limpiarMensajes();
    }
    this.cargando.set(true);
    this.liquidacion.ficha(persona.legajoId, this.anho(), this.mes()).subscribe({
      next: (ficha) => {
        this.ficha.set(ficha);
        this.forzar.set(false);
        this.cargando.set(false);
        if (ficha.items.length > 0) {
          this.cargarGrupos();
        }
      },
      error: (err: HttpErrorResponse) => {
        this.ficha.set(null);
        this.error.set(this.mensajeHttp(err, 'No se pudo cargar la liquidación del legajo.'));
        this.cargando.set(false);
      }
    });
  }

  /**
   * Refresca el catálogo de grupos en cada ficha: si se agrega un código, la próxima
   * generación lo clasifica sin obligar a recargar la página. Si falla, la ficha sigue
   * mostrándose en una tabla plana: el agrupamiento es una ayuda de lectura.
   */
  private cargarGrupos(): void {
    if (this.gruposEnCurso) {
      return;
    }
    this.gruposEnCurso = true;
    this.liquidacion.grupos().subscribe({
      next: (grupos) => {
        const catalogo = new Map<number, GrupoConcepto>();
        for (const grupo of grupos) {
          const clave: GrupoConcepto = grupo.total
            ? 'total'
            : grupo.deduccion
              ? 'deduccion'
              : grupo.noRemunerativo
                ? 'noRemunerativo'
                : grupo.remunerativo
                  ? 'remunerativo'
                  : 'otro';
          catalogo.set(grupo.codigoId, clave);
        }
        this.gruposPorCodigo.set(catalogo);
        this.gruposEnCurso = false;
      },
      error: () => {
        this.gruposPorCodigo.set(null);
        this.gruposEnCurso = false;
      }
    });
  }

  generarCargos(): void {
    const persona = this.persona();
    if (!persona || this.procesando()) {
      return;
    }
    this.procesando.set(true);
    this.limpiarMensajes();
    this.liquidacion.generarCargos(persona.legajoId, this.anho(), this.mes(), this.legajoSolicitante())
      .subscribe({
        next: (respuesta) => {
          this.publicarResultado(respuesta);
          this.procesando.set(false);
          this.cargarFicha();
        },
        error: (err: HttpErrorResponse) => {
          this.error.set(this.mensajeHttp(err, 'No se pudieron generar los cargos.'));
          this.procesando.set(false);
        }
      });
  }

  liquidar(): void {
    const persona = this.persona();
    if (!persona || this.procesando()) {
      return;
    }
    if (this.forzar() && !window.confirm('¿Confirma liquidar forzando el bloqueo del período?')) {
      return;
    }
    this.procesando.set(true);
    this.limpiarMensajes();
    this.liquidacion.liquidar(persona.legajoId, this.anho(), this.mes(), this.forzar(), this.legajoSolicitante())
      .subscribe({
        next: (respuesta) => {
          this.publicarResultado(respuesta);
          this.procesando.set(false);
          this.cargarFicha();
        },
        error: (err: HttpErrorResponse) => {
          this.error.set(this.mensajeHttp(err, 'No se pudo liquidar el legajo.'));
          this.procesando.set(false);
        }
      });
  }

  eliminarLiquidacion(): void {
    const persona = this.persona();
    if (!persona || this.procesando()) {
      return;
    }
    if (!window.confirm('¿Confirma eliminar la liquidación del legajo en el período?')) {
      return;
    }
    this.procesando.set(true);
    this.limpiarMensajes();
    this.liquidacion.eliminarLiquidacion(persona.legajoId, this.anho(), this.mes(), this.forzar(),
      this.legajoSolicitante()).subscribe({
      next: (respuesta) => {
        this.publicarResultado(respuesta);
        this.procesando.set(false);
        this.cargarFicha();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeHttp(err, 'No se pudo eliminar la liquidación.'));
        this.procesando.set(false);
      }
    });
  }

  buscarCodigos(termino: string): void {
    this.codigoSeleccionado.set(null);
    this.buscandoCodigos.set(termino.length >= 2);
    this.consultasCodigos.next(termino);
  }

  seleccionarCodigo(opcion: OpcionAutocomplete): void {
    const codigo = this.codigos().find((candidato) => candidato.codigoId === opcion.id);
    if (!codigo) {
      return;
    }
    this.codigoSeleccionado.set(codigo);
    this.codigos.set([]);
  }

  agregarNovedad(): void {
    const persona = this.persona();
    const codigo = this.codigoSeleccionado();
    if (!persona) {
      this.error.set('Seleccione un legajo.');
      return;
    }
    if (!codigo) {
      this.error.set('Seleccione un código de la lista.');
      return;
    }
    if (this.procesando()) {
      return;
    }
    this.procesando.set(true);
    this.limpiarMensajes();
    const body: RegistroNovedadRequest = {
      codigoId: codigo.codigoId,
      importe: this.importeNumerico(),
      valor: this.valorSino(),
      observaciones: this.observaciones().trim() || null,
      forzar: this.forzar()
    };
    this.liquidacion.registrarNovedad(persona.legajoId, this.anho(), this.mes(), body,
      this.legajoSolicitante()).subscribe({
      next: (respuesta) => {
        this.publicarResultado(respuesta);
        this.procesando.set(false);
        this.limpiarEditor();
        this.cargarFicha();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeHttp(err, 'No se pudo guardar la novedad.'));
        this.procesando.set(false);
      }
    });
  }

  eliminarNovedad(novedadId: number): void {
    const persona = this.persona();
    if (!persona || this.procesando()) {
      return;
    }
    if (!window.confirm('¿Confirma eliminar la novedad seleccionada?')) {
      return;
    }
    this.procesando.set(true);
    this.limpiarMensajes();
    this.liquidacion.eliminarNovedad(persona.legajoId, this.anho(), this.mes(), novedadId, this.forzar(),
      this.legajoSolicitante()).subscribe({
      next: (respuesta) => {
        this.publicarResultado(respuesta);
        this.procesando.set(false);
        this.cargarFicha();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeHttp(err, 'No se pudo eliminar la novedad.'));
        this.procesando.set(false);
      }
    });
  }

  salir(): void {
    void this.router.navigate(['/inicio']);
  }

  periodoLegible(periodo: number | null): string {
    return periodoTexto(periodo);
  }

  fechaLegible(fechaIso: string | null): string {
    if (!fechaIso) {
      return '—';
    }
    const [anho, mes, dia] = fechaIso.slice(0, 10).split('-');
    return `${dia}/${mes}/${anho}`;
  }

  anosMeses(meses: number | null): string {
    if (meses === null || meses === undefined) {
      return '—';
    }
    const anios = Math.floor(meses / 12);
    const resto = meses % 12;
    return `${anios} ${anios === 1 ? 'año' : 'años'} ${resto} ${resto === 1 ? 'mes' : 'meses'}`;
  }

  private publicarResultado(respuesta: ResultadoProcesoResponse | { resultado: string; mensaje: string }): void {
    const exitoso = (RESULTADOS_EXITOSOS as readonly string[]).includes(respuesta.resultado);
    if (exitoso) {
      this.exito.set(respuesta.mensaje);
    } else {
      this.error.set(respuesta.mensaje);
    }
  }

  private limpiarMensajes(): void {
    this.error.set(null);
    this.exito.set(null);
  }

  private limpiarEditor(): void {
    this.codigoAutocomplete?.limpiar();
    this.codigoSeleccionado.set(null);
    this.codigos.set([]);
    this.buscandoCodigos.set(false);
    this.importeTexto.set('');
    this.observaciones.set('');
  }

  /** {@code "S"} o {@code "N"} cuando el campo de importe trae ese texto. */
  private valorSino(): string | null {
    const texto = this.importeTexto().trim().toUpperCase();
    return texto === 'S' || texto === 'N' ? texto : null;
  }

  private importeNumerico(): number | null {
    if (this.valorSino()) {
      return null;
    }
    const texto = this.importeTexto().trim().replace(',', '.');
    if (texto === '') {
      return null;
    }
    const numero = Number(texto);
    return Number.isFinite(numero) ? numero : null;
  }

  private mensajeHttp(error: HttpErrorResponse, porDefecto: string): string {
    const detalle = typeof error.error?.message === 'string' ? error.error.message : null;
    if (error.status === 0) {
      return 'No hay conexión con el servicio de haberes.';
    }
    return detalle ?? porDefecto;
  }
}
