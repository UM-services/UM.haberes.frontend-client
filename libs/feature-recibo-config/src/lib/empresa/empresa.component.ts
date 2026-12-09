import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { mensajeDeError } from '@haberes/shared-api';
import { StickyFooterDirective } from '@haberes/ui-layout';

import { Empresa, empresaVacia, validarEmpresa } from './empresa.models';
import { EmpresaService } from './empresa.service';

/**
 * Datos del empleador que emiten el recibo y el LSD. Es una opción nueva:
 * reemplaza el CUIT hardcodeado del renderer y del generador de archivos.
 */
@Component({
  selector: 'haberes-empresa',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [FormsModule, StickyFooterDirective],
  templateUrl: './empresa.component.html',
})
export class EmpresaComponent implements OnInit {
  private readonly service = inject(EmpresaService);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly error = signal('');
  readonly mensaje = signal('');

  form: Empresa = empresaVacia();

  ngOnInit(): void {
    this.cargar();
  }

  get esNuevo(): boolean {
    return this.form.empresaId == null;
  }

  cargar(): void {
    this.cargando.set(true);
    this.limpiarMensajes();
    this.service.getActual().subscribe({
      next: (empresa) => {
        this.form = empresa ?? empresaVacia();
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudieron cargar los datos del empleador'));
      },
    });
  }

  guardar(): void {
    const errores = validarEmpresa(this.form);
    if (errores.length > 0) {
      this.error.set(errores.join(' | '));
      return;
    }
    this.guardando.set(true);
    this.limpiarMensajes();
    const peticion = this.esNuevo
      ? this.service.crear(this.form)
      : this.service.actualizar(this.form, this.form.empresaId as number);
    peticion.subscribe({
      next: (empresa) => {
        this.form = empresa;
        this.guardando.set(false);
        this.mensaje.set('Datos del empleador guardados.');
      },
      error: (err) => {
        this.guardando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudieron guardar los datos del empleador'));
      },
    });
  }

  private limpiarMensajes(): void {
    this.error.set('');
    this.mensaje.set('');
  }
}
