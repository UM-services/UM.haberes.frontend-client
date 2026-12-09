import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '@haberes/shared-api';

import { aEmpresaRequest, Empresa } from './empresa.models';

@Injectable({ providedIn: 'root' })
export class EmpresaService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = inject(API_URL, { optional: true }) || '/api/haberes';

  private get url(): string {
    return `${this.apiBase}/core/empresa`;
  }

  getActual(): Observable<Empresa | null> {
    return this.http.get<Empresa | null>(`${this.url}/actual`);
  }

  crear(empresa: Empresa): Observable<Empresa> {
    return this.http.post<Empresa>(this.url, aEmpresaRequest(empresa));
  }

  actualizar(empresa: Empresa, empresaId: number): Observable<Empresa> {
    return this.http.put<Empresa>(`${this.url}/${empresaId}`, aEmpresaRequest(empresa));
  }
}
