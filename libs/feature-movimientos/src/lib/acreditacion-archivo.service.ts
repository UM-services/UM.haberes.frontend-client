import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '@haberes/shared-api';

import {
  ArchivoAcreditacionJob,
  ArchivoAcreditacionJobRequest,
  ArchivoAcreditacionRequest,
  ArchivoAcreditacionResponse,
  Banco,
  ControlAcreditacionRequest,
  ControlCoberturaAcreditacion,
  OrdenPagoAcreditacionEstado,
  OrdenPagoAcreditacionRequest,
  PreparacionAcreditacion,
  RechazoAcreditacion,
} from './movimientos.models';

/**
 * Cliente del generador de archivos bancarios.
 *
 * Los masivos usan el job asíncrono (`/jobs`); los individuales siguen usando el
 * endpoint sincrónico. La orden de pago es un proceso separado.
 */
@Injectable({ providedIn: 'root' })
export class AcreditacionArchivoService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = inject(API_URL, { optional: true }) || '/api/haberes';

  private get url(): string {
    return `${this.apiBase}/core/acreditacion/archivo`;
  }

  private get jobsUrl(): string {
    return `${this.url}/jobs`;
  }

  private get ordenUrl(): string {
    return `${this.apiBase}/core/acreditacion/orden-pago`;
  }

  private get legajoBancoUrl(): string {
    return `${this.apiBase}/core/legajobanco`;
  }

  /** Generación individual sincrónica (legajo puntual). */
  generar(banco: Banco, request: ArchivoAcreditacionRequest): Observable<ArchivoAcreditacionResponse> {
    return this.http.post<ArchivoAcreditacionResponse>(`${this.url}/${banco}`, request);
  }

  crearJob(banco: Banco, request: ArchivoAcreditacionJobRequest): Observable<ArchivoAcreditacionJob> {
    return this.http.post<ArchivoAcreditacionJob>(`${this.jobsUrl}/${banco}`, request);
  }

  job(jobId: string): Observable<ArchivoAcreditacionJob> {
    return this.http.get<ArchivoAcreditacionJob>(`${this.jobsUrl}/${jobId}`);
  }

  jobs(anho: number, mes: number, banco: Banco): Observable<ArchivoAcreditacionJob[]> {
    return this.http.get<ArchivoAcreditacionJob[]>(`${this.jobsUrl}/periodo/${anho}/${mes}/${banco}`);
  }

  rechazos(jobId: string): Observable<RechazoAcreditacion[]> {
    return this.http.get<RechazoAcreditacion[]>(`${this.jobsUrl}/${jobId}/rechazos`);
  }

  control(request: ControlAcreditacionRequest): Observable<ControlCoberturaAcreditacion> {
    return this.http.post<ControlCoberturaAcreditacion>(`${this.url}/control`, request);
  }

  descargar(jobId: string): Observable<Blob> {
    return this.http.get(`${this.jobsUrl}/${jobId}/contenido`, { responseType: 'blob' });
  }

  reintentar(jobId: string): Observable<ArchivoAcreditacionJob> {
    return this.http.post<ArchivoAcreditacionJob>(`${this.jobsUrl}/${jobId}/reintentar`, {});
  }

  ordenEstado(anho: number, mes: number, fechaPago: string): Observable<OrdenPagoAcreditacionEstado> {
    return this.http.get<OrdenPagoAcreditacionEstado>(`${this.ordenUrl}/${anho}/${mes}/${fechaPago}`);
  }

  generarOrden(request: OrdenPagoAcreditacionRequest): Observable<OrdenPagoAcreditacionEstado> {
    return this.http.post<OrdenPagoAcreditacionEstado>(`${this.ordenUrl}/`, request);
  }

  prepararLegajo(legajoId: number, anho: number, mes: number): Observable<PreparacionAcreditacion> {
    return this.http.post<PreparacionAcreditacion>(
      `${this.legajoBancoUrl}/preparar/${legajoId}/${anho}/${mes}`,
      {},
    );
  }

  prepararPeriodo(anho: number, mes: number): Observable<PreparacionAcreditacion> {
    return this.http.post<PreparacionAcreditacion>(`${this.legajoBancoUrl}/preparar/${anho}/${mes}`, {});
  }

  eliminarPeriodo(anho: number, mes: number): Observable<void> {
    return this.http.delete<void>(`${this.legajoBancoUrl}/periodo/${anho}/${mes}`);
  }
}
