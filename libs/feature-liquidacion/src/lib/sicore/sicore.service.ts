import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '@haberes/shared-api';

import { AfipResponse, VarianteAfip } from './sicore.models';

/** Único cliente HTTP de la pantalla AFIP/SICORE. */
@Injectable({ providedIn: 'root' })
export class SicoreService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = inject(API_URL, { optional: true }) || '/api/haberes';

  generar(anho: number, mes: number, variante: VarianteAfip): Observable<AfipResponse> {
    return this.http.get<AfipResponse>(
      `${this.apiBase}/core/afip/${variante}/${anho}/${mes}`
    );
  }
}
