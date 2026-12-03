import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '@haberes/shared-api';

/** Cliente HTTP de la planilla No Docentes. */
@Injectable({ providedIn: 'root' })
export class PlanillaNoDocentesService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = inject(API_URL, { optional: true }) || '/api/haberes';

  descargarCategorias(anho: number, mes: number): Observable<Blob> {
    return this.http.get(
      `${this.apiBase}/core/planilla-no-docentes/categorias/${anho}/${mes}`,
      { responseType: 'blob' }
    );
  }

  descargarCodigos(anho: number, mes: number): Observable<Blob> {
    return this.http.get(
      `${this.apiBase}/core/planilla-no-docentes/codigos/${anho}/${mes}`,
      { responseType: 'blob' }
    );
  }
}
