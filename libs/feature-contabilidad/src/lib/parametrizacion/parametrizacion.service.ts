import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '@haberes/shared-api';

import {
  ConfiguracionParametrizacion,
  DependenciaRef,
  FacultadRef,
  GeograficaRef,
} from './parametrizacion.models';

/**
 * Cliente de las tres pantallas de parametrización contable.
 *
 * El CRUD del backend ya existe (`categoriaimputacion`, `cargoclaseimputacion`,
 * `codigoimputacion`) y no tiene DELETE, igual que el formulario heredado.
 */
@Injectable({ providedIn: 'root' })
export class ParametrizacionContableService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = inject(API_URL, { optional: true }) || '/api/haberes';

  filas(configuracion: ConfiguracionParametrizacion): Observable<Record<string, unknown>[]> {
    return this.http.get<Record<string, unknown>[]>(
      `${this.apiBase}/core/${configuracion.endpoint}/`,
    );
  }

  crear(
    configuracion: ConfiguracionParametrizacion,
    payload: Record<string, unknown>,
  ): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(
      `${this.apiBase}/core/${configuracion.endpoint}/`,
      payload,
    );
  }

  actualizar(
    configuracion: ConfiguracionParametrizacion,
    filaId: number,
    payload: Record<string, unknown>,
  ): Observable<Record<string, unknown>> {
    return this.http.put<Record<string, unknown>>(
      `${this.apiBase}/core/${configuracion.endpoint}/${filaId}`,
      payload,
    );
  }

  dependencias(): Observable<DependenciaRef[]> {
    return this.http.get<DependenciaRef[]>(`${this.apiBase}/core/dependencia/`);
  }

  facultades(): Observable<FacultadRef[]> {
    return this.http.get<FacultadRef[]>(`${this.apiBase}/core/facultad/`);
  }

  geograficas(): Observable<GeograficaRef[]> {
    return this.http.get<GeograficaRef[]>(`${this.apiBase}/core/geografica/`);
  }

  dimensiones(configuracion: ConfiguracionParametrizacion): Observable<Record<string, unknown>[]> {
    return this.http.get<Record<string, unknown>[]>(
      `${this.apiBase}/core/${configuracion.dimensionEndpoint}/`,
    );
  }

  buscarCuentas(termino: string): Observable<{ numeroCuenta: number; nombre: string }[]> {
    return this.http.post<{ numeroCuenta: number; nombre: string }[]>(
      `${this.apiBase}/core/cuenta/search/true`,
      [termino],
    );
  }
}
