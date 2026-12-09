import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { mensajeDeError } from '@haberes/shared-api';
import { StickyFooterDirective } from '@haberes/ui-layout';

import {
  BASES_AFIP,
  ControlContribucion,
  RUBROS_CONTRIBUCION,
  TIPOS_CONTRIBUCION,
  etiquetaBase,
  filaVacia,
  mesAnterior,
  mesSiguiente,
  normalizarFila,
  textoPeriodo,
  validarFilas,
} from './contribuciones.models';
import { ContribucionesService } from './contribuciones.service';

/**
 * Contribuciones: catálogo de tasas y conceptos patronales por período.
 *
 * Es una tabla nueva, separada de `control`. La pantalla permite cargar los
 * valores que el recibo necesita (incluida ART, SCVO y convencionales)
 * sin modificar el Control del Período ni el circuito de liquidación.
 */
@Component({
  selector: 'haberes-contribuciones',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [FormsModule, StickyFooterDirective],
  templateUrl: './contribuciones.component.html',
})
export class ContribucionesComponent implements OnInit {
  private readonly service = inject(ContribucionesService);

  readonly bases = BASES_AFIP;
  readonly tipos = TIPOS_CONTRIBUCION;
  readonly rubros = RUBROS_CONTRIBUCION;
  readonly anho = signal(new Date().getFullYear());
  readonly mes = signal(new Date().getMonth() + 1);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly sembrando = signal(false);
  readonly copiando = signal(false);
  readonly error = signal('');
  readonly mensaje = signal('');

  filas: ControlContribucion[] = [];

  private periodoCargado = { anho: this.anho(), mes: this.mes() };
  private snapshot = '[]';

  ngOnInit(): void {
    this.cargar();
  }

  get periodoTexto(): string {
    return textoPeriodo(this.anho(), this.mes());
  }

  get periodoAnteriorTexto(): string {
    const anterior = mesAnterior(this.anho(), this.mes());
    return textoPeriodo(anterior.anho, anterior.mes);
  }

  get esNuevo(): boolean {
    return this.filas.length === 0;
  }

  get activos(): number {
    return this.filas.filter((fila) => fila.activo === 1).length;
  }

  get hayCambios(): boolean {
    return this.serializar() !== this.snapshot;
  }

  cargar(): void {
    const anho = this.anho();
    const mes = this.mes();
    this.cargando.set(true);
    this.limpiarMensajes();

    this.service.getPeriodo(anho, mes).subscribe({
      next: (filas) => {
        this.filas = (filas ?? []).map(normalizarFila);
        this.periodoCargado = { anho, mes };
        this.snapshot = this.serializar();
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudieron cargar las contribuciones del período'));
      },
    });
  }

  recargarPeriodo(): void {
    const anho = Number(this.anho());
    const mes = Number(this.mes());
    if (
      !Number.isInteger(anho) ||
      anho < 2000 ||
      anho > 2100 ||
      !Number.isInteger(mes) ||
      mes < 1 ||
      mes > 12
    ) {
      this.restaurarPeriodo();
      return;
    }
    if (this.hayCambios && !window.confirm('Hay cambios sin guardar. ¿Descartarlos?')) {
      this.restaurarPeriodo();
      return;
    }
    this.cargar();
  }

  irAnterior(): void {
    const anterior = mesAnterior(this.anho(), this.mes());
    this.anho.set(anterior.anho);
    this.mes.set(anterior.mes);
    this.recargarPeriodo();
  }

  irSiguiente(): void {
    const siguiente = mesSiguiente(this.anho(), this.mes());
    this.anho.set(siguiente.anho);
    this.mes.set(siguiente.mes);
    this.recargarPeriodo();
  }

  agregar(): void {
    this.filas = [...this.filas, filaVacia(this.anho(), this.mes(), this.siguienteOrden())];
    this.limpiarMensajes();
  }

  eliminar(indice: number): void {
    this.filas = this.filas.filter((_, posicion) => posicion !== indice);
    this.limpiarMensajes();
  }

  guardar(): void {
    const errores = validarFilas(this.filas);
    if (errores.length > 0) {
      this.error.set(errores.join(' | '));
      return;
    }
    this.guardando.set(true);
    this.limpiarMensajes();
    this.service.guardar(this.anho(), this.mes(), this.filas).subscribe({
      next: (filas) => {
        this.filas = filas.map(normalizarFila);
        this.snapshot = this.serializar();
        this.guardando.set(false);
        this.mensaje.set(`Contribuciones guardadas para ${this.periodoTexto}.`);
      },
      error: (err) => {
        this.guardando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudieron guardar las contribuciones'));
      },
    });
  }

  validar(): void {
    const errores = validarFilas(this.filas);
    if (errores.length > 0) {
      this.error.set(errores.join(' | '));
      return;
    }
    this.limpiarMensajes();
    this.service.validar(this.anho(), this.mes(), this.filas).subscribe({
      next: (resultado) => {
        if (resultado.valido) {
          this.mensaje.set('La configuración es válida.');
        } else {
          this.error.set(resultado.errores.join(' | '));
        }
      },
      error: (err) => {
        this.error.set(mensajeDeError(err, 'No se pudo validar la configuración'));
      },
    });
  }

  sembrar(): void {
    if (
      this.filas.length > 0 &&
      !window.confirm('El período ya tiene filas. ¿Reemplazarlas con el seed desde Control?')
    ) {
      return;
    }
    this.sembrando.set(true);
    this.limpiarMensajes();
    this.service.seed(this.anho(), this.mes(), this.filas.length > 0).subscribe({
      next: (filas) => {
        this.filas = filas.map(normalizarFila);
        this.snapshot = this.serializar();
        this.sembrando.set(false);
        this.mensaje.set('Seed desde Control del período aplicado. Revise ART, SCVO y convencionales.');
      },
      error: (err) => {
        this.sembrando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudo cargar el seed desde Control'));
      },
    });
  }

  copiar(): void {
    if (
      this.filas.length > 0 &&
      !window.confirm('El período ya tiene filas. ¿Reemplazarlas con el período anterior?')
    ) {
      return;
    }
    this.copiando.set(true);
    this.limpiarMensajes();
    this.service.copiar(this.anho(), this.mes(), this.filas.length > 0).subscribe({
      next: (filas) => {
        this.filas = filas.map(normalizarFila);
        this.snapshot = this.serializar();
        this.copiando.set(false);
        this.mensaje.set(`Contribuciones copiadas desde ${this.periodoAnteriorTexto}.`);
      },
      error: (err) => {
        this.copiando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudo copiar el período anterior'));
      },
    });
  }

  etiquetaBase(base: number | null): string {
    return etiquetaBase(base);
  }

  private siguienteOrden(): number {
    if (this.filas.length === 0) {
      return 10;
    }
    return Math.max(...this.filas.map((fila) => fila.orden ?? 0)) + 10;
  }

  private serializar(): string {
    return JSON.stringify(this.filas.map(normalizarFila));
  }

  private restaurarPeriodo(): void {
    this.anho.set(this.periodoCargado.anho);
    this.mes.set(this.periodoCargado.mes);
  }

  private limpiarMensajes(): void {
    this.error.set('');
    this.mensaje.set('');
  }
}
