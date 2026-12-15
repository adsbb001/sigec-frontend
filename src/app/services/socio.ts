import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Socio, SocioForm } from '../models/socio';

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


}
