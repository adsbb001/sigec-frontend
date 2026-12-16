import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  DimensionRecaudacion,
  EstadoCuenta,
  FiltrosRecibo,
  Morosidad,
  Recaudacion,
  Recibo,
  ReciboResumen,
} from '../models/reporte';

@Injectable({ providedIn: 'root' })
export class ReporteService {
  private apiUrl = 'http://localhost:8080/api/reportes';

  constructor(private http: HttpClient) {}

  estadoCuenta(socioId: number): Observable<EstadoCuenta> {
    return this.http.get<EstadoCuenta>(`${this.apiUrl}/estado-cuenta/${socioId}`);
  }

  recibos(filtros: FiltrosRecibo): Observable<ReciboResumen[]> {
    return this.http.get<ReciboResumen[]>(`${this.apiUrl}/recibos`, {
      params: this.aParams({ ...filtros }),
    });
  }

  recibo(id: number): Observable<Recibo> {
    return this.http.get<Recibo>(`${this.apiUrl}/recibos/${id}`);
  }

  reciboPdf(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/recibos/${id}/pdf`, { responseType: 'blob' });
  }

  recaudacion(dimension: DimensionRecaudacion, desde: string, hasta: string): Observable<Recaudacion> {
    return this.http.get<Recaudacion>(`${this.apiUrl}/recaudacion/${dimension}`, {
      params: this.aParams({ desde, hasta }),
    });
  }

  morosidad(): Observable<Morosidad> {
    return this.http.get<Morosidad>(`${this.apiUrl}/morosidad`);
  }

  // Solo envía los filtros que tienen valor
  private aParams(filtros: Record<string, string>): HttpParams {
    let params = new HttpParams();
    for (const [clave, valor] of Object.entries(filtros)) {
      if (valor.trim() !== '') {
        params = params.set(clave, valor.trim());
      }
    }
    return params;
  }
}
