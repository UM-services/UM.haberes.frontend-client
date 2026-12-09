import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '@haberes/shared-api';

import {
  aRequest,
  ControlContribucion,
  ControlContribucionLoteRequest,
  CopiarContribucionRequest,
  ValidacionContribucionResponse,
} from './contribuciones.models';

/**
 * Cliente HTTP de Contribuciones.
 *
 * El catálogo es por período. `guardar` reemplaza el período completo; `seed` y
 * `copiar` son acciones explícitas y requieren confirmación si el período ya
 * tiene filas.
 */
@Injectable({ providedIn: 'root' })
export class ContribucionesService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = inject(API_URL, { optional: true }) || '/api/haberes';

  private get url(): string {
    return `${this.apiBase}/core/contribucion`;
  }

  getPeriodo(anho: number, mes: number): Observable<ControlContribucion[]> {
    return this.http.get<ControlContribucion[]>(`${this.url}/${anho}/${mes}`);
  }

  guardar(
    anho: number,
    mes: number,
    filas: ReadonlyArray<ControlContribucion>,
  ): Observable<ControlContribucion[]> {
    const body: ControlContribucionLoteRequest = {
      filas: filas.map((fila) => aRequest(fila)),
    };
    return this.http.put<ControlContribucion[]>(`${this.url}/${anho}/${mes}`, body);
  }

  seed(anho: number, mes: number, sobrescribir: boolean): Observable<ControlContribucion[]> {
    const body: CopiarContribucionRequest = { sobrescribir };
    return this.http.post<ControlContribucion[]>(`${this.url}/${anho}/${mes}/seed`, body);
  }

  copiar(anho: number, mes: number, sobrescribir: boolean): Observable<ControlContribucion[]> {
    const body: CopiarContribucionRequest = { sobrescribir };
    return this.http.post<ControlContribucion[]>(`${this.url}/${anho}/${mes}/copiar`, body);
  }

  validar(
    anho: number,
    mes: number,
    filas: ReadonlyArray<ControlContribucion>,
  ): Observable<ValidacionContribucionResponse> {
    const body: ControlContribucionLoteRequest = {
      filas: filas.map((fila) => aRequest(fila)),
    };
    return this.http.post<ValidacionContribucionResponse>(
      `${this.url}/${anho}/${mes}/validar`,
      body,
    );
  }
}
