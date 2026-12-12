import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EmisionMasivaForm, LoteEmision, PrevisualizacionEmision } from '../models/lote-emision';

@Injectable({ providedIn: 'root' })
export class LoteEmisionService {
  private apiUrl = 'http://localhost:8080/api/lotes-emision';

  constructor(private http: HttpClient) {}

  listar(): Observable<LoteEmision[]> {
    return this.http.get<LoteEmision[]>(this.apiUrl);
  }

  previsualizar(datos: EmisionMasivaForm): Observable<PrevisualizacionEmision> {
    return this.http.post<PrevisualizacionEmision>(`${this.apiUrl}/previsualizar`, datos);
  }

  emitir(datos: EmisionMasivaForm): Observable<LoteEmision> {
    return this.http.post<LoteEmision>(this.apiUrl, datos);
  }

  anular(id: number, motivo: string, usuarioId: number): Observable<LoteEmision> {
    return this.http.patch<LoteEmision>(`${this.apiUrl}/${id}/anular`, { motivo, usuarioId });
  }
}