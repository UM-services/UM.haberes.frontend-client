import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '@haberes/shared-api';

import { CalculoContribucionRequest, Conciliacion } from './conciliacion.models';

@Injectable({ providedIn: 'root' })
export class ConciliacionService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = inject(API_URL, { optional: true }) || '/api/haberes';

  private get url(): string {
    return `${this.apiBase}/core/contribucion`;
  }

  conciliar(anho: number, mes: number, legajoIds: number[] = []): Observable<Conciliacion> {
    const body: CalculoContribucionRequest = { legajoIds };
    return this.http.post<Conciliacion>(`${this.url}/${anho}/${mes}/conciliar`, body);
  }
}
