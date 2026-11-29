import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, finalize, of } from 'rxjs';

import { mensajeDeError } from '@haberes/shared-api';

import { AutorizarNovedadesService } from './autorizar-novedades.service';
import {
  buscarCargoActual,
  deduplicar,
  desarraigoTexto,
  describirEfecto,
  formatearHoras,
  novedadesDelGrupo
} from './autorizar-novedades.lista';
import {
  CursoCargoActual,
  EstadoNovedad,
  NovedadCurso,
  NovedadCursoVm,
  PadronesNovedades,
  TipoNovedad,
  padronVacio
} from './autorizar-novedades.models';

/**
 * Autorización de las novedades de cursos (altas, bajas y cambios de cargos)
 * que envían las facultades.
 *
 * Seis padrones (alta/baja × pendiente/autorizada/rechazada) sobre una sola
 * tabla: la acción de autorizar o rechazar la ejecuta el servidor, que aplica
 * el efecto sobre el cargo y deja el legajo listo para re-fusionar.
 */
@Component({
  selector: 'haberes-autorizar-novedades',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, FormsModule],
  templateUrl: './autorizar-novedades.component.html'
})
export class AutorizarNovedadesComponent {
  private readonly service = inject(AutorizarNovedadesService);

  readonly anho = signal<number>(new Date().getFullYear());
  readonly mes = signal<number>(new Date().getMonth() + 1);

  readonly padrones = signal<PadronesNovedades>(padronVacio());
  readonly tipo = signal<TipoNovedad>('alta');
  readonly estado = signal<EstadoNovedad>('pendiente');
  readonly seleccionada = signal<NovedadCurso | null>(null);
  readonly respuesta = signal<string>('');

  readonly isLoading = signal<boolean>(false);
  readonly isSaving = signal<boolean>(false);
  readonly isPrinting = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly exito = signal<string | null>(null);

  /** Cargos vigentes del curso de la novedad seleccionada (`curso_cargo`). */
  readonly cargosCurso = signal<CursoCargoActual[]>([]);
  readonly isLoadingCargos = signal<boolean>(false);
  private readonly cacheCargos = new Map<string, CursoCargoActual[]>();
  private secuenciaCargos = 0;

  readonly filas = computed<NovedadCursoVm[]>(() => {
    const padron = this.padronActual();
    return padron.map((novedad) => {
      const persona = novedad.persona;
      const nombre = persona?.apellidoNombre
        ? persona.apellidoNombre
        : `${persona?.apellido ?? ''}, ${persona?.nombre ?? ''}`.replace(/^, |, $/g, '');
      return {
        novedad,
        legajo: novedad.legajoId,
        docente: nombre || `Legajo ${novedad.legajoId}`,
        facultad: novedad.curso?.facultad?.nombre ?? '',
        sede: novedad.curso?.geografica?.nombre ?? '',
        curso: novedad.curso?.nombre ?? '',
        cargo: novedad.cargoTipo?.nombre ?? '',
        horas: novedad.horasSemanales ?? null,
        desarraigo: novedad.desarraigo === 1,
        solicitud: novedad.solicitud ?? '',
        respuesta: novedad.respuesta ?? ''
      };
    });
  });

  readonly totalPendientes = computed<number>(
    () => this.padrones().pendienteAlta.length + this.padrones().pendienteBaja.length
  );

  /** Todas las novedades pendientes del período, sin duplicar las que vienen en dos padrones. */
  readonly pendientes = computed<NovedadCurso[]>(() =>
    deduplicar([...this.padrones().pendienteAlta, ...this.padrones().pendienteBaja])
  );

  /**
   * Novedades del mismo legajo + curso + período que la autorización del
   * servidor resuelve junto con la seleccionada (semántica legacy).
   */
  readonly grupo = computed<NovedadCurso[]>(() => {
    const referencia = this.seleccionada();
    return referencia ? novedadesDelGrupo(this.pendientes(), referencia) : [];
  });

  readonly totalResolucion = computed<number>(() => (this.seleccionada() ? this.grupo().length + 1 : 0));

  /**
   * Novedades ya resueltas del mismo grupo que `anular` revierte junto con la
   * seleccionada (el backend anula todas las autorizadas, o todas las rechazadas).
   */
  readonly grupoResuelto = computed<NovedadCurso[]>(() => {
    const referencia = this.seleccionada();
    if (!referencia) {
      return [];
    }
    const padrones = this.padrones();
    const resueltas =
      referencia.autorizado === 1
        ? [...padrones.autorizadaAlta, ...padrones.autorizadaBaja]
        : [...padrones.rechazadaAlta, ...padrones.rechazadaBaja];
    return novedadesDelGrupo(deduplicar(resueltas), referencia);
  });

  readonly totalAnulacion = computed<number>(() =>
    this.seleccionada() ? this.grupoResuelto().length + 1 : 0
  );

  readonly puedeVisar = computed<boolean>(() => {
    const novedad = this.seleccionada();
    return !!novedad && this.estado() === 'pendiente' && !this.isSaving();
  });

  readonly puedeAnular = computed<boolean>(() => {
    const novedad = this.seleccionada();
    return !!novedad && this.estado() !== 'pendiente' && !this.isSaving();
  });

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
    this.limpiarSeleccion();
    this.padrones.set(padronVacio());
  }

  onMesChange(valor: number): void {
    this.mes.set(valor);
    this.padrones.set(padronVacio());
    this.limpiarSeleccion();
  }

  onAnhoChange(valor: number): void {
    this.anho.set(valor);
    this.padrones.set(padronVacio());
    this.limpiarSeleccion();
  }

  cambiarTipo(tipo: TipoNovedad): void {
    this.tipo.set(tipo);
    this.limpiarSeleccion();
  }

  cambiarEstado(estado: EstadoNovedad): void {
    this.estado.set(estado);
    this.limpiarSeleccion();
  }

  seleccionar(fila: NovedadCursoVm): void {
    this.seleccionada.set(fila.novedad);
    this.respuesta.set('');
    this.error.set(null);
    this.exito.set(null);
    this.cargarCargosCurso(fila.novedad);
  }

  /** Cargo vigente del docente para el cargo tipo de la novedad, si existe. */
  cargoActualDe(novedad: NovedadCurso): CursoCargoActual | null {
    return buscarCargoActual(this.cargosCurso(), novedad);
  }

  /** Efecto de autorizar la novedad, comparado contra el cargo vigente. */
  efectosDe(novedad: NovedadCurso): string[] {
    return describirEfecto(novedad, this.cargoActualDe(novedad));
  }

  horasTexto(horas: number | null | undefined): string {
    return formatearHoras(horas);
  }

  desarraigoTexto(valor: number | null | undefined): string {
    return desarraigoTexto(valor);
  }

  /** Chip de tipo de la novedad: Alta, Cambio y Baja pueden combinarse. */
  tiposDe(novedad: NovedadCurso): string[] {
    const tipos: string[] = [];
    if (novedad.alta === 1) {
      tipos.push('Alta');
    }
    if (novedad.cambio === 1) {
      tipos.push('Cambio');
    }
    if (novedad.baja === 1) {
      tipos.push('Baja');
    }
    return tipos.length > 0 ? tipos : ['Sin tipo'];
  }

  clasesTipo(tipo: string): string {
    switch (tipo) {
      case 'Alta':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Baja':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Cambio':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      default:
        return 'bg-um-surface text-um-muted border-um-border';
    }
  }

  docenteDe(novedad: NovedadCurso): string {
    const persona = novedad.persona;
    if (persona?.apellidoNombre) {
      return persona.apellidoNombre;
    }
    const armado = `${persona?.apellido ?? ''}, ${persona?.nombre ?? ''}`.replace(/^, |, $/g, '');
    return armado || `Legajo ${novedad.legajoId}`;
  }

  facultadDe(novedad: NovedadCurso): string {
    return novedad.curso?.facultad?.nombre ?? '';
  }

  sedeDe(novedad: NovedadCurso): string {
    return novedad.curso?.geografica?.nombre ?? '';
  }

  private cargarCargosCurso(novedad: NovedadCurso): void {
    const clave = `${novedad.cursoId}-${novedad.anho}-${novedad.mes}`;
    const enCache = this.cacheCargos.get(clave);
    if (enCache) {
      // Invalida cualquier consulta en vuelo de otro curso.
      this.secuenciaCargos++;
      this.cargosCurso.set(enCache);
      this.isLoadingCargos.set(false);
      return;
    }

    const secuencia = ++this.secuenciaCargos;
    this.isLoadingCargos.set(true);
    this.cargosCurso.set([]);
    this.service
      .getCargosCurso(novedad.cursoId, novedad.anho, novedad.mes)
      .pipe(
        finalize(() => {
          if (secuencia === this.secuenciaCargos) {
            this.isLoadingCargos.set(false);
          }
        })
      )
      .subscribe({
        next: (cargos) => {
          if (secuencia !== this.secuenciaCargos) {
            return;
          }
          this.cacheCargos.set(clave, cargos);
          this.cargosCurso.set(cargos);
        },
        error: () => {
          if (secuencia === this.secuenciaCargos) {
            this.cargosCurso.set([]);
          }
        }
      });
  }

  revisar(): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.exito.set(null);
    this.limpiarSeleccion();
    this.service
      .getPadrones(this.anho(), this.mes())
      .pipe(
        catchError(() => {
          this.error.set('No se pudieron cargar las novedades del período.');
          return of(padronVacio());
        }),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe((padrones) => this.padrones.set(padrones));
  }

  autorizar(): void {
    this.visar(true);
  }

  rechazar(): void {
    this.visar(false);
  }

  /** Imprime el padrón del período completo o sólo los pendientes. */
  imprimir(soloPendientes: boolean): void {
    this.isPrinting.set(true);
    this.error.set(null);
    const descarga$ = soloPendientes
      ? this.service.descargarPendientes(this.anho(), this.mes())
      : this.service.descargarPeriodo(this.anho(), this.mes());

    descarga$.pipe(finalize(() => this.isPrinting.set(false))).subscribe({
      next: (blob) => {
        const sufijo = soloPendientes ? '-pendientes' : '';
        this.abrirPdf(blob, `novedades-cursos${sufijo}-${this.mes()}-${this.anho()}.pdf`);
      },
      error: (err: HttpErrorResponse) =>
        this.error.set(mensajeDeError(err, 'No se pudo generar el reporte de novedades.'))
    });
  }

  anular(): void {
    const novedad = this.seleccionada();
    if (!novedad) {
      return;
    }
    const mensaje = 'Se revertirá el estado de la novedad y su efecto sobre el cargo del docente. ¿Continuar?';
    if (!window.confirm(mensaje)) {
      return;
    }

    this.isSaving.set(true);
    this.error.set(null);
    this.exito.set(null);
    this.service
      .anular(novedad.cursoCargoNovedadId)
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: () => {
          this.exito.set('Novedad anulada.');
          this.recargar();
        },
        error: (err: HttpErrorResponse) =>
          this.error.set(mensajeDeError(err, 'No se pudo anular la novedad.'))
      });
  }

  private visar(autorizado: boolean): void {
    const novedad = this.seleccionada();
    const respuesta = this.respuesta().trim();
    if (!novedad) {
      this.error.set('Elija una novedad de la lista.');
      return;
    }
    if (!respuesta) {
      this.error.set('Falta RESPUESTA.');
      return;
    }

    this.isSaving.set(true);
    this.error.set(null);
    this.exito.set(null);
    const accion$ = autorizado
      ? this.service.autorizar(novedad.cursoCargoNovedadId, respuesta)
      : this.service.rechazar(novedad.cursoCargoNovedadId, respuesta);

    accion$.pipe(finalize(() => this.isSaving.set(false))).subscribe({
      next: () => {
        this.exito.set(autorizado ? 'Novedad autorizada y aplicada.' : 'Novedad rechazada.');
        this.recargar();
      },
      error: (err: HttpErrorResponse) =>
        this.error.set(mensajeDeError(err, 'No se pudo registrar la novedad.'))
    });
  }

  /** Recarga los padrones sin limpiar el mensaje de resultado. */
  private recargar(): void {
    this.isLoading.set(true);
    // Los cargos vigentes cambian al autorizar, rechazar o anular una novedad.
    this.cacheCargos.clear();
    this.service
      .getPadrones(this.anho(), this.mes())
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (padrones) => {
          this.padrones.set(padrones);
          this.seleccionada.set(null);
          this.respuesta.set('');
        },
        error: () => this.error.set('No se pudieron recargar las novedades del período.')
      });
  }

  private limpiarSeleccion(): void {
    this.seleccionada.set(null);
    this.respuesta.set('');
    this.secuenciaCargos++;
    this.cargosCurso.set([]);
    this.isLoadingCargos.set(false);
  }

  private abrirPdf(blob: Blob, nombre: string): void {
    const pdf = blob.type === 'application/pdf' ? blob : new Blob([blob], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(pdf);
    const ventana = window.open(url, '_blank');
    if (!ventana) {
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = nombre;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
    }
    setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
  }

  private padronActual(): NovedadCurso[] {
    const padrones = this.padrones();
    const tipo = this.tipo();
    switch (this.estado()) {
      case 'pendiente':
        return tipo === 'alta' ? padrones.pendienteAlta : padrones.pendienteBaja;
      case 'autorizada':
        return tipo === 'alta' ? padrones.autorizadaAlta : padrones.autorizadaBaja;
      default:
        return tipo === 'alta' ? padrones.rechazadaAlta : padrones.rechazadaBaja;
    }
  }
}
