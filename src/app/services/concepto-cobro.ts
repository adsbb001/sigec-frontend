import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ConceptoCobro, ConceptoCobroForm } from '../models/concepto-cobro';

@Injectable({ providedIn: 'root' })
export class ConceptoCobroService {
  private apiUrl = 'http://localhost:8080/api/conceptos-cobro';

  constructor(private http: HttpClient) {}

  listar(): Observable<ConceptoCobro[]> {
    return this.http.get<ConceptoCobro[]>(this.apiUrl);
  }

  listarActivos(): Observable<ConceptoCobro[]> {
    return this.http.get<ConceptoCobro[]>(`${this.apiUrl}/activos`);
  }

  crear(datos: ConceptoCobroForm): Observable<ConceptoCobro> {
    return this.http.post<ConceptoCobro>(this.apiUrl, datos);
  }

  actualizar(id: number, datos: ConceptoCobroForm): Observable<ConceptoCobro> {
    return this.http.put<ConceptoCobro>(`${this.apiUrl}/${id}`, datos);
  }

  desactivar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // OJO: en el backend de conceptos, activar es PATCH (en socios es PUT)
  activar(id: number): Observable<ConceptoCobro> {
    return this.http.patch<ConceptoCobro>(`${this.apiUrl}/${id}/activar`, {});
  }
}