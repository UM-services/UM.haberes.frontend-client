import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '@haberes/shared-api';

/** Cliente HTTP del Libro de Sueldos Digital. */
@Injectable({ providedIn: 'root' })
export class LibroSueldosDigitalService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = inject(API_URL, { optional: true }) || '/api/haberes';

  /**
   * Genera el ZIP del Libro de Sueldos Digital.
   *
   * Una lista vacía significa “todos los legajos liquidados del período”, igual que el legacy.
   */
  generar(anho: number, mes: number, legajoIds: number[]): Observable<Blob> {
    return this.http.post(
      `${this.apiBase}/core/libroSueldo/generate/${anho}/${mes}`,
      legajoIds,
      { responseType: 'blob' }
    );
  }
}
