import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Socio, SocioForm } from '../models/socio';
import { Pagina } from '../models/pagina';

@Injectable({
  providedIn: 'root',
})
export class SocioService {
  private apiUrl = 'http://localhost:8080/api/socios';

  constructor(private http: HttpClient) {}

  listar(): Observable<Socio[]> {
    return this.http.get<Socio[]>(this.apiUrl);
  }

  buscar(texto: string): Observable<Socio[]> {
    return this.http.get<Socio[]>(`${this.apiUrl}?busqueda=${texto}`);
  }

  obtenerPorId(id: number): Observable<Socio> {
    return this.http.get<Socio>(`${this.apiUrl}/${id}`);
  }

  crear(datos: SocioForm): Observable<Socio> {
    return this.http.post<Socio>(this.apiUrl, datos);
  }

  actualizar(id: number, datos: SocioForm): Observable<Socio> {
    return this.http.put<Socio>(`${this.apiUrl}/${id}`, datos);
  }

  desactivar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  activar(id: number): Observable<Socio> {
    return this.http.put<Socio>(`${this.apiUrl}/${id}/activar`, {});
  }

  listarPaginado(busqueda: string, page: number, size: number): Observable<Pagina<Socio>> {
    let params = new HttpParams().set('page', page).set('size', size).set('sort', 'nombres,asc');

    if (busqueda.trim()) {
      params = params.set('busqueda', busqueda.trim());
    }
    return this.http.get<Pagina<Socio>>(`${this.apiUrl}/paginado`, { params });
  }
}
