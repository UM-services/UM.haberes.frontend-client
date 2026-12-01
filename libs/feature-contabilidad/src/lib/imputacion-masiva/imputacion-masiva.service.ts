import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '@haberes/shared-api';

import {
  AsientoSueldosGenerarRequest,
  AsientoSueldosJob,
  AsientoSueldosPeriodo,
  AsientoSueldosPropuesta,
  AsientoSueldosPropuestaRequest,
  AsientoSueldosResultado,
  CuentaContable,
  InicioAsientoSueldosJob,
} from './imputacion-masiva.models';

/**
 * Único cliente HTTP de la imputación masiva.
 *
 * - `preview` no persiste nada: devuelve el asiento propuesto y sus advertencias.
 * - `generar` reemplaza el asiento del período en tesoreria-core y actualiza la acreditación.
 * - `borrarAsiento` y `borrarImputaciones` son acciones separadas (no se mezclan).
 */
@Injectable({ providedIn: 'root' })
export class ImputacionMasivaService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = inject(API_URL, { optional: true }) || '/api/haberes';

  private get url(): string {
    return `${this.apiBase}/core/contable/asientoSueldos`;
  }

  getPeriodo(anho: number, mes: number): Observable<AsientoSueldosPeriodo> {
    return this.http.get<AsientoSueldosPeriodo>(`${this.url}/periodo/${anho}/${mes}`);
  }

  proponer(payload: AsientoSueldosPropuestaRequest): Observable<AsientoSueldosPropuesta> {
    return this.http.post<AsientoSueldosPropuesta>(`${this.url}/preview`, payload);
  }

  generar(payload: AsientoSueldosGenerarRequest): Observable<AsientoSueldosResultado> {
    return this.http.post<AsientoSueldosResultado>(this.url, payload);
  }

  borrarAsiento(anho: number, mes: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${anho}/${mes}`);
  }

  borrarImputaciones(anho: number, mes: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/imputaciones/${anho}/${mes}`);
  }

  crearJob(anho: number, mes: number): Observable<InicioAsientoSueldosJob> {
    return this.http.post<InicioAsientoSueldosJob>(`${this.url}/individuales`, { anho, mes });
  }

  job(jobId: string): Observable<AsientoSueldosJob> {
    return this.http.get<AsientoSueldosJob>(`${this.url}/individuales/jobs/${jobId}`);
  }

  jobs(anho: number, mes: number): Observable<AsientoSueldosJob[]> {
    return this.http.get<AsientoSueldosJob[]>(`${this.url}/individuales/jobs/periodo/${anho}/${mes}`);
  }

  reintentarJob(jobId: string): Observable<AsientoSueldosJob> {
    return this.http.post<AsientoSueldosJob>(`${this.url}/individuales/jobs/${jobId}/reintentar`, {});
  }

  cancelarJob(jobId: string): Observable<void> {
    return this.http.post<void>(`${this.url}/individuales/jobs/${jobId}/cancelar`, {});
  }

  buscarCuentas(termino: string): Observable<CuentaContable[]> {
    return this.http.post<CuentaContable[]>(`${this.apiBase}/core/cuenta/search/true`, [termino]);
  }

  descargarPlanilla(
    anhoDesde: number,
    mesDesde: number,
    anhoHasta: number,
    mesHasta: number,
  ): Observable<Blob> {
    return this.http.get(
      `${this.apiBase}/core/sheet/comparaImputacionSueldos/${anhoDesde}/${mesDesde}/${anhoHasta}/${mesHasta}`,
      { responseType: 'blob' },
    );
  }

  descargarCruce(anho: number, mes: number): Observable<Blob> {
    return this.http.get(`${this.apiBase}/core/sheet/cruceImputaciones/${anho}/${mes}`, {
      responseType: 'blob',
    });
  }
}
