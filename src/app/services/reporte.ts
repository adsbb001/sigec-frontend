import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ClaveReporte, Reporte } from '../models/reporte';

@Injectable({ providedIn: 'root' })
export class ReporteService {
  private apiUrl = 'http://localhost:8080/api/reportes';

  constructor(private http: HttpClient) {}

  obtener(clave: ClaveReporte, filtros: Record<string, string>): Observable<Reporte> {
    return this.http.get<Reporte>(`${this.apiUrl}/${clave}`, { params: this.aParams(filtros) });
  }

  pdf(clave: ClaveReporte, filtros: Record<string, string>): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${clave}/pdf`, {
      params: this.aParams(filtros),
      responseType: 'blob',
    });
  }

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
