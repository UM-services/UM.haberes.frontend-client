import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';

import { PermisosService, mensajeDeError } from '@haberes/shared-api';
import { OpcionAutocomplete, UiAutocompleteComponent } from '@haberes/ui-layout';

import { ParametrizacionContableService } from './parametrizacion.service';
import {
  CONFIGURACIONES,
  ConfiguracionParametrizacion,
  DependenciaRef,
  FilaImputacion,
  FormParametrizacion,
  TipoImputacion,
  formularioVacio,
  numeroONulo,
} from './parametrizacion.models';

/**
 * Pantalla única de las tres opciones de parametrización contable.
 *
 * El `tipo` llega por `data` de la ruta (`cargos`, `clases`, `codigos`): cambia el endpoint, la
 * dimensión (categoría / cargo con clase / código) y las cuentas editables.
 */
@Component({
  selector: 'haberes-parametrizacion-contable',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [FormsModule, UiAutocompleteComponent],
  templateUrl: './parametrizacion.component.html',
})
export class ParametrizacionContableComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(ParametrizacionContableService);
  private readonly permisos = inject(PermisosService);

  readonly configuracion: ConfiguracionParametrizacion = this.configuracionDeRuta();
  readonly puedeEditar = this.permisos.hasPermisoSignal(`${this.configuracion.clavePermiso}.editar`);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly error = signal('');
  readonly mensaje = signal('');

  readonly filas = signal<FilaImputacion[]>([]);
  readonly dependencias = signal<DependenciaRef[]>([]);
  readonly facultades = signal<Map<number, string>>(new Map());
  readonly geograficas = signal<Map<number, string>>(new Map());
  readonly dimensiones = signal<Map<number, string>>(new Map());
  readonly dependenciaFiltro = signal<number | null>(null);

  readonly form = signal<FormParametrizacion>(formularioVacio(this.configuracion));
  readonly opcionesCuenta = signal<Record<string, OpcionAutocomplete[]>>({});
  readonly buscandoCuenta = signal<Record<string, boolean>>({});

  readonly formatearCuenta = (opcion: OpcionAutocomplete): string => opcion.etiqueta;

  readonly dimensionesLista = computed(() =>
    Array.from(this.dimensiones().entries())
      .map(([id, nombre]) => ({ id, nombre }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre)),
  );

  readonly filasFiltradas = computed(() => {
    const filtro = this.dependenciaFiltro();
    return filtro == null
      ? this.filas()
      : this.filas().filter((fila) => fila.dependenciaId === filtro);
  });

  readonly pendientes = computed(() => this.filasFiltradas().filter((fila) => fila.pendiente).length);

  ngOnInit(): void {
    this.cargarCatalogos();
    this.cargarFilas();
  }

  cargarCatalogos(): void {
    forkJoin({
      dependencias: this.service.dependencias(),
      facultades: this.service.facultades(),
      geograficas: this.service.geograficas(),
      dimensiones: this.service.dimensiones(this.configuracion),
    }).subscribe({
      next: ({ dependencias, facultades, geograficas, dimensiones }) => {
        this.dependencias.set(dependencias ?? []);
        this.facultades.set(
          new Map((facultades ?? []).map((f) => [f.facultadId, f.nombre ?? String(f.facultadId)])),
        );
        this.geograficas.set(
          new Map((geograficas ?? []).map((g) => [g.geograficaId, g.nombre ?? String(g.geograficaId)])),
        );
        this.dimensiones.set(
          new Map(
            (dimensiones ?? []).map((dimension) => [
              Number(dimension[this.configuracion.dimensionIdCampo]),
              String(dimension['nombre'] ?? dimension[this.configuracion.dimensionIdCampo]),
            ]),
          ),
        );
      },
      error: (err) => this.error.set(mensajeDeError(err, 'No se pudieron cargar los catálogos')),
    });
  }

  cargarFilas(): void {
    this.cargando.set(true);
    this.service.filas(this.configuracion).subscribe({
      next: (filas) => {
        this.filas.set((filas ?? []).map((fila) => this.toFila(fila)));
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudieron cargar las imputaciones'));
      },
    });
  }

  nueva(): void {
    const filtro = this.dependenciaFiltro();
    this.form.set({ ...formularioVacio(this.configuracion), dependenciaId: filtro });
    this.limpiarMensajes();
  }

  editar(fila: FilaImputacion): void {
    this.form.set({
      filaId: fila.id,
      dependenciaId: fila.dependenciaId,
      dimensionId: fila.dimensionId,
      cuentas: { ...fila.cuentas },
    });
    this.limpiarMensajes();
  }

  guardar(): void {
    if (!this.puedeEditar()) {
      this.error.set('No tiene permiso para editar las cuentas de imputación.');
      return;
    }
    const form = this.form();
    if (form.dependenciaId == null || form.dimensionId == null) {
      this.error.set('Seleccione la dependencia y la dimensión antes de guardar.');
      return;
    }
    const dependencia = this.dependencias().find((d) => d.dependenciaId === form.dependenciaId);
    if (!dependencia) {
      this.error.set('La dependencia seleccionada no existe.');
      return;
    }
    const payload: Record<string, unknown> = {
      dependenciaId: dependencia.dependenciaId,
      facultadId: dependencia.facultadId ?? 0,
      geograficaId: dependencia.geograficaId ?? 0,
      [this.configuracion.dimensionCampo]: form.dimensionId,
    };
    this.configuracion.cuentas.forEach(({ campo }) => {
      payload[campo] = form.cuentas[campo];
    });

    this.guardando.set(true);
    this.limpiarMensajes();
    const peticion =
      form.filaId == null
        ? this.service.crear(this.configuracion, payload)
        : this.service.actualizar(this.configuracion, form.filaId, payload);
    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.mensaje.set('Imputación guardada.');
        this.cargarFilas();
      },
      error: (err) => {
        this.guardando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudo guardar la imputación'));
      },
    });
  }

  setDependencia(valor: unknown): void {
    const dependenciaId = numeroONulo(valor);
    this.form.update((form) => ({ ...form, dependenciaId }));
  }

  setDimension(valor: unknown): void {
    const dimensionId = numeroONulo(valor);
    this.form.update((form) => ({ ...form, dimensionId }));
  }

  setFiltro(valor: unknown): void {
    this.dependenciaFiltro.set(numeroONulo(valor));
  }

  setCuenta(campo: string, valor: unknown): void {
    const cuenta = numeroONulo(valor);
    this.form.update((form) => ({ ...form, cuentas: { ...form.cuentas, [campo]: cuenta } }));
  }

  seleccionarCuenta(campo: string, opcion: OpcionAutocomplete): void {
    this.form.update((form) => ({
      ...form,
      cuentas: { ...form.cuentas, [campo]: Number(opcion.id) },
    }));
  }

  buscarCuenta(campo: string, termino: string): void {
    const texto = termino.trim();
    if (texto.length === 0) {
      this.opcionesCuenta.update((opciones) => ({ ...opciones, [campo]: [] }));
      return;
    }
    this.buscandoCuenta.update((buscando) => ({ ...buscando, [campo]: true }));
    this.service.buscarCuentas(texto).subscribe({
      next: (cuentas) => {
        this.opcionesCuenta.update((opciones) => ({
          ...opciones,
          [campo]: (cuentas ?? []).map((cuenta) => ({
            id: cuenta.numeroCuenta,
            etiqueta: String(cuenta.numeroCuenta),
            detalle: cuenta.nombre,
            monoEtiqueta: true,
          })),
        }));
        this.buscandoCuenta.update((buscando) => ({ ...buscando, [campo]: false }));
      },
      error: () => {
        this.opcionesCuenta.update((opciones) => ({ ...opciones, [campo]: [] }));
        this.buscandoCuenta.update((buscando) => ({ ...buscando, [campo]: false }));
      },
    });
  }

  textoCuenta(campo: string): string {
    const valor = this.form().cuentas[campo];
    return valor == null ? '' : String(valor);
  }

  dependenciaFacultad(): number {
    return this.dependencias().find((d) => d.dependenciaId === this.form().dependenciaId)?.facultadId ?? 0;
  }

  dependenciaGeografica(): number {
    return this.dependencias().find((d) => d.dependenciaId === this.form().dependenciaId)?.geograficaId ?? 0;
  }

  dependenciaTexto(fila: FilaImputacion): string {
    const dependencia = this.dependencias().find((d) => d.dependenciaId === fila.dependenciaId);
    return dependencia ? dependencia.acronimo || dependencia.nombre || String(dependencia.dependenciaId) : String(fila.dependenciaId);
  }

  facultadTexto(facultadId: number): string {
    return this.facultades().get(facultadId) ?? (facultadId ? String(facultadId) : '—');
  }

  geograficaTexto(geograficaId: number): string {
    return this.geograficas().get(geograficaId) ?? (geograficaId ? String(geograficaId) : '—');
  }

  dimensionTexto(dimensionId: number): string {
    return this.dimensiones().get(dimensionId) ?? String(dimensionId);
  }

  cuentaTexto(cuenta: number | null | undefined): string {
    return cuenta == null ? '—' : String(cuenta);
  }

  private toFila(raw: Record<string, unknown>): FilaImputacion {
    const id = Number(raw[this.configuracion.idCampo]);
    const cuentas = Object.fromEntries(
      this.configuracion.cuentas.map(({ campo }) => [campo, numeroONulo(raw[campo])]),
    ) as Record<string, number | null>;
    const pendiente = Object.values(cuentas).some((cuenta) => cuenta === id);
    return {
      id,
      dependenciaId: Number(raw['dependenciaId']),
      facultadId: Number(raw['facultadId']),
      geograficaId: Number(raw['geograficaId']),
      dimensionId: Number(raw[this.configuracion.dimensionCampo]),
      cuentas,
      pendiente,
    };
  }

  private configuracionDeRuta(): ConfiguracionParametrizacion {
    const tipo = (this.route.snapshot.data['tipo'] ?? 'cargos') as TipoImputacion;
    return CONFIGURACIONES[tipo] ?? CONFIGURACIONES.cargos;
  }

  private limpiarMensajes(): void {
    this.error.set('');
    this.mensaje.set('');
  }
}
