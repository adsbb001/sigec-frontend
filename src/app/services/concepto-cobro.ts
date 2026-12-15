import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ConceptoCobro, ConceptoCobroForm } from '../models/concepto-cobro';
import { Pagina } from '../models/pagina';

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

  listarPaginado(page: number, size: number): Observable<Pagina<ConceptoCobro>> {
    const params = new HttpParams().set('page', page).set('size', size).set('sort', 'nombre,asc');
    return this.http.get<Pagina<ConceptoCobro>>(`${this.apiUrl}/paginado`, { params });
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