import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription, switchMap, takeWhile, timer } from 'rxjs';

import { mensajeDeError } from '@haberes/shared-api';
import { ImportePipe, OpcionAutocomplete, UiAutocompleteComponent } from '@haberes/ui-layout';

import {
  AcreditacionPeriodo,
  AsientoSueldosJob,
  AsientoSueldosLinea,
  AsientoSueldosPeriodo,
  AdvertenciaAsiento,
  DiferenciaPeriodo,
  LineaFormulario,
  conceptoPeriodo,
  lineaVacia,
  mesAnterior,
  mesSiguiente,
  textoPeriodo,
} from './imputacion-masiva.models';
import { ImputacionMasivaService } from './imputacion-masiva.service';

type ModoJob = 'PENDIENTE' | 'EN_PROCESO' | 'COMPLETADO' | 'ERROR' | 'CANCELADO';

/**
 * Generar Imputación Masiva: replica `frmAsiento.frm` (bonos.vb6).
 *
 * Propone el asiento de sueldos del período a partir de las imputaciones, permite editar
 * líneas, lo persiste en tesorería y limpia/regenera las imputaciones. El botón de limpiar
 * está separado en dos acciones: borrar el asiento y borrar las imputaciones del período.
 */
@Component({
  selector: 'haberes-imputacion-masiva',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [FormsModule, ImportePipe, UiAutocompleteComponent],
  templateUrl: './imputacion-masiva.component.html',
})
export class ImputacionMasivaComponent implements OnInit {
  private readonly service = inject(ImputacionMasivaService);
  private readonly destroyRef = inject(DestroyRef);

  private polling?: Subscription;

  readonly anho = signal(new Date().getFullYear());
  readonly mes = signal(new Date().getMonth() + 1);

  readonly deshabilitado = computed(() => this.cargando() || this.generando());

  private readonly _periodo = signal<AsientoSueldosPeriodo | null>(null);
  readonly periodo = this._periodo.asReadonly();

  readonly lineas = signal<AsientoSueldosLinea[]>([]);
  readonly advertencias = signal<AdvertenciaAsiento[]>([]);
  readonly diferencias = signal<DiferenciaPeriodo[]>([]);

  readonly sueldosAjustado = signal<number | null>(null);
  readonly numeroAsiento = signal<number | null>(null);

  readonly cargando = signal(false);
  readonly proponiendo = signal(false);
  readonly generando = signal(false);
  readonly job = signal<AsientoSueldosJob | null>(null);
  readonly historial = signal<AsientoSueldosJob[]>([]);

  readonly error = signal('');
  readonly mensaje = signal('');

  readonly linea = signal<LineaFormulario>(lineaVacia(''));
  readonly indiceEnEdicion = signal<number | null>(null);
  readonly cuentasOpciones = signal<OpcionAutocomplete[]>([]);
  readonly buscandoCuentas = signal(false);

  readonly desdeAnho = signal(new Date().getFullYear());
  readonly desdeMes = signal(1);
  readonly hastaAnho = signal(new Date().getFullYear());
  readonly hastaMes = signal(new Date().getMonth() + 1);

  readonly totalDebe = computed(() => this.sumar(1));
  readonly totalHaber = computed(() => this.sumar(0));
  readonly diferencia = computed(() => this.redondear(this.totalDebe() - this.totalHaber()));
  readonly cuadra = computed(() => this.diferencia() === 0);

  readonly formatearCuenta = (opcion: OpcionAutocomplete): string => opcion.etiqueta;

  ngOnInit(): void {
    // La pantalla opera por período, no por legajo.
    this.cargar();
  }

  get concepto(): string {
    return conceptoPeriodo(this.anho(), this.mes());
  }

  get periodoTexto(): string {
    return textoPeriodo(this.anho(), this.mes());
  }

  get ordenTexto(): string {
    const orden = this.numeroAsiento();
    return orden && orden > 0 ? String(orden) : '—';
  }

  get acreditacion(): AcreditacionPeriodo | null {
    return this.periodo()?.acreditacion ?? null;
  }

  get totales() {
    return (
      this.periodo()?.totales ?? {
        totalRemunerativo: 0,
        totalNoRemunerativo: 0,
        totalNeto: 0,
        totalImputado: 0,
        totalAportes: 0,
        totalLeyesSociales: 0,
      }
    );
  }

  get jobActivo(): boolean {
    const job = this.job();
    return !!job && (job.estado === 'PENDIENTE' || job.estado === 'EN_PROCESO');
  }

  cargar(): void {
    const anho = this.anho();
    const mes = this.mes();
    this.cargando.set(true);
    this.service.getPeriodo(anho, mes).subscribe({
      next: (periodo) => {
        this._periodo.set(periodo);
        this.lineas.set(periodo.asiento?.lineas ?? []);
        this.diferencias.set(periodo.diferencias ?? []);
        this.sueldosAjustado.set(periodo.acreditacion?.sueldosAjustados ?? null);
        this.numeroAsiento.set(periodo.acreditacion?.ordenContable ?? null);
        this.advertencias.set([]);
        this.cargando.set(false);
        this.cargarHistorial();
      },
      error: (err) => {
        this.cargando.set(false);
        this._periodo.set(null);
        this.lineas.set([]);
        this.error.set(mensajeDeError(err, 'No se pudo cargar el período'));
      },
    });
  }

  irAnterior(): void {
    const anterior = mesAnterior(this.anho(), this.mes());
    this.irA(anterior.anho, anterior.mes);
  }

  irSiguiente(): void {
    const siguiente = mesSiguiente(this.anho(), this.mes());
    this.irA(siguiente.anho, siguiente.mes);
  }

  recargarPeriodo(): void {
    const anho = Number(this.anho());
    const mes = Number(this.mes());
    if (!anho || anho < 2000 || anho > 2100 || !mes || mes < 1 || mes > 12) {
      return;
    }
    this.irA(anho, mes);
  }

  proponer(): void {
    this.proponiendo.set(true);
    this.limpiarMensajes();
    this.service
      .proponer({
        anho: this.anho(),
        mes: this.mes(),
        sueldosAjustado: this.sueldosAjustado(),
        lineasManuales: [],
      })
      .subscribe({
        next: (propuesta) => {
          this.proponiendo.set(false);
          this.lineas.set(propuesta.lineas);
          this.advertencias.set(propuesta.advertencias);
          this.mensaje.set(`Asiento propuesto para ${this.periodoTexto}.`);
        },
        error: (err) => {
          this.proponiendo.set(false);
          this.error.set(mensajeDeError(err, 'No se pudo proponer el asiento'));
        },
      });
  }

  ajustar(): void {
    if (!this.sueldosAjustado() || this.sueldosAjustado() === 0) {
      this.error.set('Indique el importe de sueldos ajustado antes de ajustar.');
      return;
    }
    this.proponer();
  }

  editarLinea(indice: number): void {
    const linea = this.lineas()[indice];
    if (!linea) {
      return;
    }
    this.indiceEnEdicion.set(indice);
    this.linea.set({
      numeroCuenta: linea.numeroCuenta,
      nombreCuenta: linea.nombreCuenta ?? '',
      debita: linea.debita === 1 ? 1 : 0,
      importe: linea.importe,
      concepto: linea.concepto ?? this.concepto,
    });
  }

  eliminarLinea(indice: number): void {
    const lineas = [...this.lineas()];
    lineas.splice(indice, 1);
    this.lineas.set(lineas);
    if (this.indiceEnEdicion() === indice) {
      this.limpiarFormLinea();
    }
  }

  guardarLinea(): void {
    const form = this.linea();
    if (!form.numeroCuenta || form.numeroCuenta <= 0) {
      this.error.set('Debe seleccionar una cuenta contable.');
      return;
    }
    if (form.importe == null || form.importe <= 0) {
      this.error.set('El importe debe ser mayor que cero.');
      return;
    }
    const nueva: AsientoSueldosLinea = {
      numeroCuenta: form.numeroCuenta,
      nombreCuenta: form.nombreCuenta,
      debita: form.debita,
      importe: this.redondear(form.importe),
      concepto: form.concepto || this.concepto,
    };
    const lineas = [...this.lineas()];
    const indice = this.indiceEnEdicion();
    if (indice == null) {
      lineas.push(nueva);
    } else {
      lineas[indice] = nueva;
    }
    this.lineas.set(lineas);
    this.limpiarMensajes();
    this.limpiarFormLinea();
  }

  limpiarFormLinea(): void {
    this.indiceEnEdicion.set(null);
    this.linea.set(lineaVacia(this.concepto));
  }

  onBuscarCuenta(termino: string): void {
    const texto = termino.trim();
    if (texto.length === 0) {
      this.cuentasOpciones.set([]);
      return;
    }
    this.buscandoCuentas.set(true);
    this.service.buscarCuentas(texto).subscribe({
      next: (cuentas) => {
        this.cuentasOpciones.set(
          (cuentas ?? []).map((cuenta) => ({
            id: cuenta.numeroCuenta,
            etiqueta: String(cuenta.numeroCuenta),
            detalle: cuenta.nombre,
            monoEtiqueta: true,
          })),
        );
        this.buscandoCuentas.set(false);
      },
      error: () => {
        this.cuentasOpciones.set([]);
        this.buscandoCuentas.set(false);
      },
    });
  }

  onCuentaSeleccionada(opcion: OpcionAutocomplete): void {
    this.linea.update((linea) => ({
      ...linea,
      numeroCuenta: Number(opcion.id),
      nombreCuenta: opcion.detalle ?? '',
    }));
  }

  aNumero(valor: unknown): number | null {
    if (valor === null || valor === undefined || valor === '') {
      return null;
    }
    const numero = Number(valor);
    return Number.isFinite(numero) ? numero : null;
  }

  textoCuentaLinea(): string {
    const cuenta = this.linea().numeroCuenta;
    return cuenta == null ? '' : String(cuenta);
  }

  setSueldosAjustado(valor: unknown): void {
    this.sueldosAjustado.set(this.aNumero(valor));
  }

  setDebita(valor: number): void {
    this.linea.update((linea) => ({ ...linea, debita: valor === 1 ? 1 : 0 }));
  }

  setImporte(valor: unknown): void {
    this.linea.update((linea) => ({ ...linea, importe: this.aNumero(valor) }));
  }

  setConcepto(valor: string): void {
    this.linea.update((linea) => ({ ...linea, concepto: valor }));
  }

  generar(): void {
    if (!this.acreditacion) {
      this.error.set('El período no tiene acreditación configurada. Complete el período antes de generar.');
      return;
    }
    if (this.lineas().length === 0) {
      this.error.set('El asiento no tiene líneas.');
      return;
    }
    if (!this.cuadra()) {
      const confirmado = window.confirm(
        `El asiento no cuadra: Debe ${this.totalDebe()} / Haber ${this.totalHaber()}.\n\n` +
          'El formulario heredado permitía guardarlo igual. ¿Continuar?',
      );
      if (!confirmado) {
        return;
      }
    }
    this.generando.set(true);
    this.limpiarMensajes();
    this.service
      .generar({
        anho: this.anho(),
        mes: this.mes(),
        numero: this.numeroParaGenerar(),
        concepto: this.concepto,
        sueldosOriginal: this.totales.totalImputado,
        sueldosAjustado: this.sueldosAjustado(),
        contribucionesPatronales: this.acreditacion.contribucionesPatronales,
        lineas: this.lineas(),
      })
      .subscribe({
        next: (resultado) => {
          this.generando.set(false);
          this.numeroAsiento.set(resultado.orden);
          this.mensaje.set(`Asiento ${resultado.orden} guardado para ${this.periodoTexto}.`);
          this.cargar();
        },
        error: (err) => {
          this.generando.set(false);
          this.error.set(mensajeDeError(err, 'No se pudo generar el asiento'));
        },
      });
  }

  borrarAsiento(): void {
    const orden = this.numeroAsiento();
    if (!orden || orden <= 0) {
      this.error.set('El período no tiene un asiento para borrar.');
      return;
    }
    const confirmado = window.confirm(
      `Se eliminará el asiento ${orden} de ${this.periodoTexto}.\n` +
        'Las imputaciones del período NO se tocan. ¿Continuar?',
    );
    if (!confirmado) {
      return;
    }
    this.service.borrarAsiento(this.anho(), this.mes()).subscribe({
      next: () => {
        this.mensaje.set(`Asiento ${orden} eliminado.`);
        this.cargar();
      },
      error: (err) => this.error.set(mensajeDeError(err, 'No se pudo borrar el asiento')),
    });
  }

  borrarImputaciones(): void {
    const texto = window.prompt(
      `Esta acción borra TODAS las imputaciones y diferencias de ${this.periodoTexto}.\n` +
        'Escriba BORRAR para confirmar:',
    );
    if ((texto ?? '').trim().toUpperCase() !== 'BORRAR') {
      return;
    }
    this.service.borrarImputaciones(this.anho(), this.mes()).subscribe({
      next: () => {
        this.mensaje.set(`Imputaciones de ${this.periodoTexto} eliminadas.`);
        this.cargar();
      },
      error: (err) => this.error.set(mensajeDeError(err, 'No se pudieron borrar las imputaciones')),
    });
  }

  generarIndividuales(): void {
    const confirmado = window.confirm(
      `Se limpiarán las imputaciones de ${this.periodoTexto} y se regenerarán todos los legajos ` +
        'acreditados. ¿Continuar?',
    );
    if (!confirmado) {
      return;
    }
    this.limpiarMensajes();
    this.service.crearJob(this.anho(), this.mes()).subscribe({
      next: (inicio) => {
        if (inicio.job) {
          this.job.set(inicio.job);
          this.iniciarPolling(inicio.job.jobId);
        }
        this.mensaje.set(
          inicio.iniciado
            ? 'Proceso iniciado. El avance se actualiza automáticamente.'
            : 'Ya hay un proceso en curso para el período; se muestra su avance.',
        );
      },
      error: (err) => this.error.set(mensajeDeError(err, 'No se pudo iniciar la generación individual')),
    });
  }

  reintentarJob(): void {
    const job = this.job();
    if (!job) {
      return;
    }
    this.service.reintentarJob(job.jobId).subscribe({
      next: (reintentado) => {
        this.job.set(reintentado);
        this.iniciarPolling(reintentado.jobId);
      },
      error: (err) => this.error.set(mensajeDeError(err, 'No se pudo reintentar el proceso')),
    });
  }

  cancelarJob(): void {
    const job = this.job();
    if (!job) {
      return;
    }
    this.service.cancelarJob(job.jobId).subscribe({
      next: () => this.refrescarJob(job.jobId),
      error: (err) => this.error.set(mensajeDeError(err, 'No se pudo cancelar el proceso')),
    });
  }

  descargarPlanilla(): void {
    this.service
      .descargarPlanilla(
        this.desdeAnho(),
        this.desdeMes(),
        this.hastaAnho(),
        this.hastaMes(),
      )
      .subscribe({
        next: (blob) => this.guardar(blob, `imputaciones_${this.desdeAnho()}-${this.desdeMes()}_${this.hastaAnho()}-${this.hastaMes()}.xlsx`),
        error: (err) => this.error.set(mensajeDeError(err, 'No se pudo descargar la planilla')),
      });
  }

  descargarCruce(): void {
    this.service.descargarCruce(this.anho(), this.mes()).subscribe({
      next: (blob) => this.guardar(blob, `cruce_${this.anho()}-${this.mes()}.xlsx`),
      error: (err) => this.error.set(mensajeDeError(err, 'No se pudo descargar el cruce')),
    });
  }

  trackJob(_indice: number, job: AsientoSueldosJob): string {
    return job.jobId;
  }

  estadoJob(job: AsientoSueldosJob): string {
    return ESTADOS[job.estado];
  }

  private cargarHistorial(): void {
    this.service.jobs(this.anho(), this.mes()).subscribe({
      next: (jobs) => this.historial.set(jobs ?? []),
      error: () => this.historial.set([]),
    });
  }

  private iniciarPolling(jobId: string): void {
    this.detenerPolling();
    this.polling = timer(0, 1500)
      .pipe(
        switchMap(() => this.service.job(jobId)),
        takeWhile((job) => job.estado === 'PENDIENTE' || job.estado === 'EN_PROCESO', true),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (job) => {
          this.job.set(job);
          if (job.estado === 'COMPLETADO') {
            this.mensaje.set(
              job.errores.length > 0
                ? `Proceso completado con ${job.errores.length} legajo(s) con error.`
                : 'Proceso completado.',
            );
            this.cargar();
          }
          if (job.estado === 'ERROR') {
            this.error.set(job.mensaje ?? 'El proceso terminó con error.');
          }
        },
        error: () => this.detenerPolling(),
      });
  }

  private refrescarJob(jobId: string): void {
    this.service.job(jobId).subscribe({
      next: (job) => this.job.set(job),
      error: () => undefined,
    });
  }

  private detenerPolling(): void {
    this.polling?.unsubscribe();
    this.polling = undefined;
  }

  private numeroParaGenerar(): number | null {
    const numero = this.numeroAsiento();
    return numero !== null && numero > 0 ? numero : null;
  }

  private irA(anho: number, mes: number): void {
    this.limpiarMensajes();
    this.anho.set(anho);
    this.mes.set(mes);
    this.cargar();
  }

  private sumar(debita: 0 | 1): number {
    return this.redondear(
      this.lineas()
        .filter((linea) => (linea.debita === 1 ? 1 : 0) === debita)
        .reduce((total, linea) => total + Number(linea.importe ?? 0), 0),
    );
  }

  private redondear(valor: number): number {
    return Math.round((Number(valor) + Number.EPSILON) * 100) / 100;
  }

  private guardar(blob: Blob, nombre: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = nombre;
    link.click();
    URL.revokeObjectURL(url);
  }

  private limpiarMensajes(): void {
    this.error.set('');
    this.mensaje.set('');
  }
}

const ESTADOS: Record<ModoJob, string> = {
  PENDIENTE: 'Pendiente',
  EN_PROCESO: 'En proceso',
  COMPLETADO: 'Completado',
  ERROR: 'Error',
  CANCELADO: 'Cancelado',
};
