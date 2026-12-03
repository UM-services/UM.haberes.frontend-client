import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '@haberes/shared-api';

/** Cliente HTTP de la generación del SAC. */
@Injectable({ providedIn: 'root' })
export class SacService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = inject(API_URL, { optional: true }) || '/api/haberes';

  simular(anho: number, semestre: number): Observable<Blob> {
    return this.http.get(`${this.apiBase}/core/sac/simular/${anho}/${semestre}`, {
      responseType: 'blob'
    });
  }

  generar(anho: number, semestre: number, adelanto: boolean): Observable<void> {
    return this.http.post<void>(
      `${this.apiBase}/core/sac/generar/${anho}/${semestre}/${adelanto ? 1 : 0}`,
      null
    );
  }
}
