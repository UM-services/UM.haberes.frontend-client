import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { API_URL, PermisosService } from '@haberes/shared-api';
import { InputFechaComponent } from '@haberes/ui-layout';
import { switchMap, takeWhile, timer } from 'rxjs';

import { AcreditacionArchivoService } from '../acreditacion-archivo.service';
import {
  ArchivoAcreditacionJob,
  ArchivoAcreditacionJobRequest,
  Banco,
  Codigo,
  ControlCoberturaAcreditacion,
  Dependencia,
  EstadoArchivoAcreditacionJob,
  EtapaArchivoAcreditacionJob,
  OrdenPagoAcreditacionEstado,
  RechazoAcreditacion,
} from '../movimientos.models';
import { descargarBlob } from '../shared/descarga-archivo';
import { PeriodoNavComponent } from '../shared/periodo-nav/periodo-nav.component';
import { ControlCoberturaAcreditacionComponent } from '../shared/control-cobertura-acreditacion/control-cobertura-acreditacion.component';
import { RechazosGridComponent } from '../shared/rechazos-grid/rechazos-grid.component';

/**
 * Generación masiva del archivo de acreditación (legacy: `frmGenSantander` y
 * `frmGenOtrosBcos`). El archivo corre como job asíncrono; la orden de pago se
 * genera en un paso separado a partir de los archivos completos.
 */
@Component({
  selector: 'haberes-archivo-masivo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CommonModule,
    FormsModule,
    InputFechaComponent,
    PeriodoNavComponent,
    RechazosGridComponent,
    ControlCoberturaAcreditacionComponent,
  ],
  templateUrl: './archivo-masivo.component.html',
})
export class ArchivoMasivoComponent implements OnInit {
  readonly banco = input.required<Banco>();

  private readonly http = inject(HttpClient);
  private readonly service = inject(AcreditacionArchivoService);
  private readonly permisos = inject(PermisosService);
  private readonly apiBase = inject(API_URL, { optional: true }) || '/api/haberes';
  private readonly destroyRef = inject(DestroyRef);

  readonly esOtrosBancos = computed(() => this.banco() === 'otrosbancos');

  anho = signal(new Date().getFullYear());
  mes = signal(new Date().getMonth() + 1);
  fechaPago = signal(this.hoyIso());
  numEnvio = signal(1);

  administrativos = signal(false);
  docentes = signal(false);

  dependencias = signal<Dependencia[]>([]);
  dependenciaId = signal(0);

  soloCodigo = signal(false);
  codigoBusqueda = signal('');
  codigos = signal<Codigo[]>([]);
  codigoId = signal<number | null>(null);

  cci = signal(true);

  generando = signal(false);
  eliminando = signal(false);
  ordenGenerando = signal(false);
  jobActivo = signal<ArchivoAcreditacionJob | null>(null);
  historial = signal<ArchivoAcreditacionJob[]>([]);
  ordenEstado = signal<OrdenPagoAcreditacionEstado | null>(null);
  rechazos = signal<RechazoAcreditacion[]>([]);
  control = signal<ControlCoberturaAcreditacion | null>(null);
  controlCargando = signal(false);
  mensaje = signal<string | null>(null);
  error = signal<string | null>(null);

  readonly progreso = computed(() => this.jobActivo()?.progreso ?? 0);
  readonly etapa = computed(() => this.etapaTexto(this.jobActivo()?.etapa ?? null));
  readonly bancosFaltantes = computed(() =>
    (this.ordenEstado()?.bancos ?? []).filter((banco) => banco.estado !== 'COMPLETADO'),
  );
  readonly puedeGenerarOrden = computed(
    () =>
      this.permisos.hasPermiso('movimientos.orden_pago.generar') &&
      (this.ordenEstado()?.bancos ?? []).some((banco) => banco.estado === 'COMPLETADO'),
  );
  readonly puedeConsultarControl = computed(() =>
    this.permisos.hasPermiso('movimientos.acreditacion_control.consultar'),
  );

  readonly salida = computed(() => {
    const adm = this.administrativos();
    const doc = this.docentes();
    if (adm && !doc) {
      return 'A';
    }
    if (doc && !adm) {
      return 'D';
    }
    return 'T';
  });

  ngOnInit(): void {
    this.cargarDependencias();
    this.cargarHistorial();
    this.cargarOrden();
  }

  cargarDependencias(): void {
    this.http.get<Dependencia[]>(`${this.apiBase}/core/dependencia/`).subscribe({
      next: (dependencias) => this.dependencias.set(dependencias ?? []),
      error: () => this.dependencias.set([]),
    });
  }

  onPeriodo(periodo: { anho: number; mes: number }): void {
    this.anho.set(periodo.anho);
    this.mes.set(periodo.mes);
    this.rechazos.set([]);
    this.mensaje.set(null);
    this.error.set(null);
    this.jobActivo.set(null);
    this.control.set(null);
    this.cargarHistorial();
    this.cargarOrden();
  }

  buscarCodigos(): void {
    const texto = this.codigoBusqueda().trim();
    if (texto.length < 2) {
      this.codigos.set([]);
      return;
    }
    this.http
      .get<Codigo[]>(`${this.apiBase}/core/codigo/search/${encodeURIComponent(texto)}`)
      .subscribe({
        next: (codigos) => this.codigos.set(codigos ?? []),
        error: () => this.codigos.set([]),
      });
  }

  onCodigoSeleccionado(valor: number | string): void {
    const codigoId = Number(valor);
    this.codigoId.set(Number.isInteger(codigoId) && codigoId > 0 ? codigoId : null);
  }

  onSoloCodigo(marcado: boolean): void {
    this.soloCodigo.set(marcado);
    if (!marcado) {
      this.codigoId.set(null);
      this.codigos.set([]);
      this.codigoBusqueda.set('');
    }
  }

  generar(): void {
    this.error.set(null);
    this.mensaje.set(null);
    this.rechazos.set([]);

    if (!this.fechaPago()) {
      this.error.set('Debe indicar la fecha de pago.');
      return;
    }
    if (this.soloCodigo() && !this.codigoId()) {
      this.error.set('Seleccione el código de novedades.');
      return;
    }

    this.generando.set(true);
    const request: ArchivoAcreditacionJobRequest = {
      anho: this.anho(),
      mes: this.mes(),
      fechaPago: this.fechaPago(),
      numEnvio: this.numEnvio() || 1,
      salida: this.salida(),
      dependenciaId: this.dependenciaId() || 0,
      codigoId: this.soloCodigo() ? this.codigoId() ?? 0 : 0,
      cci: this.cci(),
    };
    this.service.crearJob(this.banco(), request).subscribe({
      next: (job) => this.seguirJob(job),
      error: (err: HttpErrorResponse) => {
        if (err.status === 409 && this.esJob(err.error)) {
          this.seguirJob(err.error);
          return;
        }
        this.generando.set(false);
        this.error.set(this.mensajeHttp(err, 'No se pudo iniciar la generación del archivo.'));
      },
    });
  }

  reintentar(job: ArchivoAcreditacionJob): void {
    this.error.set(null);
    this.mensaje.set(null);
    this.service.reintentar(job.jobId).subscribe({
      next: (nuevo) => this.seguirJob(nuevo),
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeHttp(err, 'No se pudo reintentar el job.'));
      },
    });
  }

  descargarDeNuevo(job: ArchivoAcreditacionJob): void {
    this.descargar(job);
  }

  generarOrden(): void {
    if (!this.fechaPago()) {
      this.error.set('Debe indicar la fecha de pago.');
      return;
    }
    const faltantes = this.bancosFaltantes();
    const forzarParcial = faltantes.length > 0;
    if (
      forzarParcial &&
      !confirm(
        `Falta el archivo completo de ${faltantes
          .map((banco) => this.bancoTexto(banco.banco))
          .join(', ')}. ¿Generar la orden de pago parcial?`,
      )
    ) {
      return;
    }

    this.ordenGenerando.set(true);
    this.error.set(null);
    this.service
      .generarOrden({
        anho: this.anho(),
        mes: this.mes(),
        fechaPago: this.fechaPago(),
        forzarParcial,
      })
      .subscribe({
        next: (estado) => {
          this.ordenEstado.set(estado);
          this.ordenGenerando.set(false);
          this.mensaje.set(this.mensajeOrden(estado));
        },
        error: (err: HttpErrorResponse) => {
          this.ordenGenerando.set(false);
          this.error.set(this.mensajeHttp(err, 'No se pudo generar la orden de pago.'));
        },
      });
  }

  analizarCobertura(): void {
    if (!this.puedeConsultarControl()) {
      return;
    }
    this.controlCargando.set(true);
    this.service
      .control({
        anho: this.anho(),
        mes: this.mes(),
        fechaPago: this.fechaPago() || undefined,
        salida: this.salida(),
        dependenciaId: this.dependenciaId() || 0,
        codigoId: this.soloCodigo() ? this.codigoId() ?? 0 : 0,
        cci: this.cci(),
      })
      .subscribe({
        next: (control) => {
          this.control.set(control);
          this.controlCargando.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.controlCargando.set(false);
          this.error.set(this.mensajeHttp(err, 'No se pudo consultar el control de cobertura.'));
        },
      });
  }

  eliminarPeriodo(): void {
    if (this.generando()) {
      return;
    }
    if (
      !confirm(
        `¿Eliminar todos los CBUs preparados del período ${this.mes()}/${this.anho()}? ` +
          'Las liquidaciones ya acreditadas no se revierten.',
      )
    ) {
      return;
    }
    this.eliminando.set(true);
    this.error.set(null);
    this.mensaje.set(null);
    this.service.eliminarPeriodo(this.anho(), this.mes()).subscribe({
      next: () => {
        this.mensaje.set('CBUs del período eliminados.');
        this.rechazos.set([]);
        this.eliminando.set(false);
        this.cargarHistorial();
        this.cargarOrden();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeHttp(err, 'No se pudieron eliminar los CBUs del período.'));
        this.eliminando.set(false);
      },
    });
  }

  importe(valor: number | null | undefined): string {
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(valor ?? 0);
  }

  estadoTexto(estado: EstadoArchivoAcreditacionJob | 'SIN_ARCHIVO' | null): string {
    switch (estado) {
      case 'PENDIENTE':
        return 'Pendiente';
      case 'EN_PROCESO':
        return 'En proceso';
      case 'COMPLETADO':
        return 'Completado';
      case 'ERROR':
        return 'Error';
      case 'CANCELADO':
        return 'Cancelado';
      case 'SIN_ARCHIVO':
        return 'Sin archivo';
      default:
        return '—';
    }
  }

  etapaTexto(etapa: EtapaArchivoAcreditacionJob | null): string {
    switch (etapa) {
      case 'ENCOLADO':
        return 'En cola';
      case 'PREPARANDO':
        return 'Preparando CBUs';
      case 'GENERANDO':
        return 'Generando archivo';
      case 'GUARDANDO':
        return 'Guardando archivo';
      default:
        return 'Sin etapa';
    }
  }

  bancoTexto(banco: Banco | null): string {
    return banco === 'otrosbancos' ? 'Otros Bancos' : 'Santander';
  }

  puedeDescargar(job: ArchivoAcreditacionJob): boolean {
    return job.estado === 'COMPLETADO' && job.contenidoDisponible;
  }

  puedeReintentar(job: ArchivoAcreditacionJob): boolean {
    return job.estado === 'ERROR';
  }

  mensajeOrden(estado: OrdenPagoAcreditacionEstado): string {
    if (!estado.orden.existe) {
      return 'No hay una orden de pago generada para el período.';
    }
    return `Orden de pago: PV ${estado.orden.puntoVenta ?? '—'}-${
      estado.orden.numeroComprobante ?? '—'
    } por ${this.importe(estado.orden.totalSantander)} + ${this.importe(
      estado.orden.totalOtrosBancos,
    )}.`;
  }

  private seguirJob(job: ArchivoAcreditacionJob): void {
    this.jobActivo.set(job);
    this.generando.set(true);
    timer(0, 1500)
      .pipe(
        switchMap(() => this.service.job(job.jobId)),
        takeWhile(
          (actual) => actual.estado === 'PENDIENTE' || actual.estado === 'EN_PROCESO',
          true,
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (actual) => {
          this.jobActivo.set(actual);
          if (actual.estado === 'COMPLETADO') {
            this.generando.set(false);
            this.mensaje.set(
              `Archivo ${actual.nombreArchivo}: ${actual.cantidad ?? 0} legajos por ${this.importe(
                actual.total,
              )}.`,
            );
            this.descargar(actual);
            this.cargarRechazos(actual.jobId);
            this.cargarHistorial();
            this.cargarOrden();
            this.analizarCobertura();
          } else if (actual.estado === 'ERROR' || actual.estado === 'CANCELADO') {
            this.generando.set(false);
            this.error.set(actual.mensaje ?? 'No se pudo generar el archivo.');
            this.cargarHistorial();
          }
        },
        error: (err: HttpErrorResponse) => {
          this.generando.set(false);
          this.error.set(this.mensajeHttp(err, 'Se perdió el estado del job de generación.'));
        },
      });
  }

  private descargar(job: ArchivoAcreditacionJob): void {
    if (!job.contenidoDisponible || !job.nombreArchivo) {
      return;
    }
    this.service.descargar(job.jobId).subscribe({
      next: (blob) => descargarBlob(blob, job.nombreArchivo ?? 'archivo.txt'),
      error: (err: HttpErrorResponse) => {
        this.error.set(
          this.mensajeHttp(err, 'El archivo se generó, pero no se pudo descargar.'),
        );
      },
    });
  }

  private cargarRechazos(jobId: string): void {
    this.service.rechazos(jobId).subscribe({
      next: (rechazos) => this.rechazos.set(rechazos ?? []),
      error: () => this.rechazos.set([]),
    });
  }

  private cargarHistorial(): void {
    this.service.jobs(this.anho(), this.mes(), this.banco()).subscribe({
      next: (jobs) => {
        const lista = jobs ?? [];
        this.historial.set(lista);
        const activo = lista.find(
          (job) => job.estado === 'PENDIENTE' || job.estado === 'EN_PROCESO',
        );
        if (activo && !this.generando()) {
          this.seguirJob(activo);
        }
      },
      error: () => this.historial.set([]),
    });
  }

  private cargarOrden(): void {
    if (!this.fechaPago()) {
      this.ordenEstado.set(null);
      return;
    }
    this.service.ordenEstado(this.anho(), this.mes(), this.fechaPago()).subscribe({
      next: (estado) => this.ordenEstado.set(estado),
      error: () => this.ordenEstado.set(null),
    });
  }

  private esJob(valor: unknown): valor is ArchivoAcreditacionJob {
    return !!valor && typeof valor === 'object' && 'jobId' in valor;
  }

  private hoyIso(): string {
    const hoy = new Date();
    return `${hoy.getFullYear()}-${this.dos(hoy.getMonth() + 1)}-${this.dos(hoy.getDate())}`;
  }

  private dos(valor: number): string {
    return String(valor).padStart(2, '0');
  }

  private mensajeHttp(err: HttpErrorResponse, generico: string): string {
    const body = err.error as { message?: unknown; detail?: unknown } | string | null;
    if (typeof body === 'string' && body.trim()) {
      return body.trim();
    }
    if (body && typeof body === 'object') {
      if (typeof body.detail === 'string' && body.detail) {
        return body.detail;
      }
      if (typeof body.message === 'string' && body.message) {
        return body.message;
      }
    }
    return generico;
  }
}
