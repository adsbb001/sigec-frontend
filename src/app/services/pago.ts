import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Pago, PagoForm } from '../models/pago';

@Injectable({ providedIn: 'root' })
export class PagoService {
  private apiUrl = 'http://localhost:8080/api/pagos';

  constructor(private http: HttpClient) {}

  listar(): Observable<Pago[]> {
    return this.http.get<Pago[]>(this.apiUrl);
  }

  registrar(datos: PagoForm): Observable<Pago> {
    return this.http.post<Pago>(this.apiUrl, datos);
  }

  anular(id: number, motivo: string, usuarioId: number): Observable<Pago> {
    return this.http.post<Pago>(`${this.apiUrl}/${id}/anular`, { motivo, usuarioId });
  }

  listarPorFecha(fecha: string): Observable<Pago[]> {
    return this.http.get<Pago[]>(`${this.apiUrl}?fecha=${fecha}`);
  }

}
