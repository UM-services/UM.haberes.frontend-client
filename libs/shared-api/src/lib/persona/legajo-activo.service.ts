import { Injectable, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, finalize, map, of, shareReplay } from 'rxjs';

import type { Persona } from '../auth/auth.service';
import { PersonaSearchService, textoPersona } from './persona-search.service';
import {
  descartesLegajoActivo,
  guardarLegajoActivo,
  leerLegajoActivo,
  olvidarLegajoActivo,
} from './legajo-activo.storage';

/**
 * Persona con la que se está trabajando, compartida entre las opciones de una
 * misma app (Novedades, Liquidación o Simulador).
 *
 * Las pantallas publican la persona elegida en su funnel de selección con
 * `fijar()` y, al iniciar, piden la persona activa con `restaurar()`. Sólo se
 * persiste el legajo y el nombre para mostrar; la persona completa se recarga
 * por legajo, igual que hace el buscador estándar al elegir una coincidencia.
 */
@Injectable({ providedIn: 'root' })
export class LegajoActivoService {
  private readonly personas = inject(PersonaSearchService);

  /** Persona completa en memoria; null si todavía no se resolvió en esta sesión. */
  private readonly personaActual = signal<Persona | null>(null);

  /** Persona activa como señal de sólo lectura. */
  readonly persona = this.personaActual.asReadonly();

  /** Restauración en curso, compartida entre llamadas concurrentes del mismo legajo. */
  private enCurso: { legajoId: number; observable: Observable<Persona | null> } | null = null;

  /** Último descarte conocido; si cambia (logout/401) se limpia la memoria. */
  private descartes = descartesLegajoActivo();

  /**
   * Publica la persona elegida y la persiste. Es idempotente: si ya era la
   * persona activa y el nombre no cambió, no reescribe el almacenamiento.
   */
  fijar(persona: Persona): void {
    this.sincronizarDescartes();
    this.personaActual.set(persona);

    const nombre = this.nombreParaMostrar(persona);
    const guardado = leerLegajoActivo();
    if (
      guardado?.legajoId === persona.legajoId &&
      guardado.apellidoNombre === nombre
    ) {
      return;
    }
    guardarLegajoActivo({
      version: 1,
      legajoId: persona.legajoId,
      apellidoNombre: nombre,
    });
  }

  /**
   * Devuelve la persona activa al iniciar una pantalla:
   *
   * - en memoria (caso normal al cambiar de opción): emite sin HTTP;
   * - en `sessionStorage` (primer ingreso o F5): recarga por legajo y cachea;
   * - sin legajo: emite `null`.
   *
   * Una respuesta que llega tarde se descarta si mientras tanto se eligió otra
   * persona, para no pisar la selección vigente.
   */
  restaurar(): Observable<Persona | null> {
    this.sincronizarDescartes();
    const enMemoria = this.personaActual();
    // Una persona parcial (por ejemplo, el fallback de una fila que sólo trae
    // legajo y nombre) no se usa como caché completa: se recarga por legajo.
    if (enMemoria?.apellido && enMemoria?.nombre) {
      return of(enMemoria);
    }

    const guardado = leerLegajoActivo();
    if (!guardado) {
      return of(enMemoria);
    }
    const solicitado = guardado.legajoId;
    if (this.enCurso?.legajoId === solicitado) {
      return this.enCurso.observable;
    }

    const descartesAlPedir = descartesLegajoActivo();
    const respaldo: Persona = {
      legajoId: solicitado,
      apellido: '',
      nombre: '',
      apellidoNombre: guardado.apellidoNombre ?? `Legajo ${solicitado}`,
    };

    const peticion = this.personas.getPersonaByLegajo(solicitado).pipe(
      map((persona) => {
        if (
          descartesLegajoActivo() !== descartesAlPedir ||
          !this.sigueSiendoElActivo(solicitado)
        ) {
          return null;
        }
        this.personaActual.set(persona);
        guardarLegajoActivo({
          version: 1,
          legajoId: persona.legajoId,
          apellidoNombre: this.nombreParaMostrar(persona),
        });
        return persona;
      }),
      catchError((error: HttpErrorResponse) => {
        if (
          descartesLegajoActivo() !== descartesAlPedir ||
          !this.sigueSiendoElActivo(solicitado)
        ) {
          return of(null);
        }
        if (error?.status === 404) {
          olvidarLegajoActivo();
          return of(null);
        }
        // Error de red/servidor: se conserva el legajo y el nombre guardado para
        // que la pantalla muestre el contexto y pueda informar el error al consultar.
        return of(respaldo);
      }),
      finalize(() => {
        if (this.enCurso?.observable === peticion) {
          this.enCurso = null;
        }
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    this.enCurso = { legajoId: solicitado, observable: peticion };
    return peticion;
  }

  /** Descarta la persona activa (logout, 401 o acción explícita del usuario). */
  olvidar(): void {
    this.personaActual.set(null);
    this.enCurso = null;
    olvidarLegajoActivo();
    this.descartes = descartesLegajoActivo();
  }

  /** Limpia la copia en memoria si otra vía (logout/401) descartó el legajo. */
  private sincronizarDescartes(): void {
    const actuales = descartesLegajoActivo();
    if (actuales === this.descartes) {
      return;
    }
    this.descartes = actuales;
    this.personaActual.set(null);
    this.enCurso = null;
  }

  private sigueSiendoElActivo(legajoId: number): boolean {
    const actual = this.personaActual();
    if (actual && actual.legajoId !== legajoId) {
      return false;
    }
    const guardado = leerLegajoActivo();
    return !guardado || guardado.legajoId === legajoId;
  }

  private nombreParaMostrar(persona: Persona): string {
    return textoPersona(persona) || `Legajo ${persona.legajoId}`;
  }
}
