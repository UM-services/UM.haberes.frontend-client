import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '@haberes/shared-api';

import { ReciboEmitido, ReciboLoteJob, ReciboPublico, ReciboResumen } from './recibo.models';

@Injectable({ providedIn: 'root' })
export class ReciboService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = inject(API_URL, { optional: true }) || '/api/haberes';

  emitir(anho: number, mes: number, legajoId: number, tipo: string): Observable<ReciboEmitido> {
    return this.http.post<ReciboEmitido>(
      `${this.apiBase}/core/recibo/${anho}/${mes}/emitir/${legajoId}`,
      { tipo },
    );
  }

  pdf(reciboId: number): Observable<Blob> {
    return this.http.get(`${this.apiBase}/report/ui/recibo/pdf/${reciboId}`, {
      responseType: 'blob',
    });
  }

  listarPeriodo(anho: number, mes: number): Observable<ReciboResumen[]> {
    return this.http.get<ReciboResumen[]>(`${this.apiBase}/core/recibo/periodo/${anho}/${mes}`);
  }

  registrarEntrega(reciboId: number, medio = 'PORTAL'): Observable<ReciboResumen> {
    return this.http.post<ReciboResumen>(`${this.apiBase}/core/recibo/${reciboId}/entrega`, { medio });
  }

  verificarPublico(codigo: string): Observable<ReciboPublico> {
    return this.http.get<ReciboPublico>(`${this.apiBase}/core/recibo/publico/${codigo}`);
  }

  iniciarLote(anho: number, mes: number, tipo: string, legajoIds: number[] = []): Observable<ReciboLoteJob> {
    return this.http.post<ReciboLoteJob>(`${this.apiBase}/core/recibo/lote/${anho}/${mes}`, {
      tipo,
      legajoIds,
    });
  }

  estadoLote(jobId: string): Observable<ReciboLoteJob> {
    return this.http.get<ReciboLoteJob>(`${this.apiBase}/core/recibo/lote/${jobId}`);
  }

  reintentarLote(jobId: string): Observable<ReciboLoteJob> {
    return this.http.post<ReciboLoteJob>(`${this.apiBase}/core/recibo/lote/${jobId}/reintentar`, {});
  }

  zipLote(jobId: string): Observable<Blob> {
    return this.http.get(`${this.apiBase}/report/ui/recibo/zip/${jobId}`, {
      responseType: 'blob',
    });
  }

  pdfPublico(codigo: string): Observable<Blob> {
    return this.http.get(`${this.apiBase}/report/publico/recibo/pdf/${codigo}`, {
      responseType: 'blob',
    });
  }
}
