import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Puesto, PuestoForm } from '../models/puesto';

@Injectable({ providedIn: 'root' })
export class PuestoService {
  private apiUrl = 'http://localhost:8080/api/puestos';

  constructor(private http: HttpClient) {}

  listar(): Observable<Puesto[]> {
    return this.http.get<Puesto[]>(this.apiUrl);
  }

  buscar(texto: string): Observable<Puesto[]> {
    return this.http.get<Puesto[]>(`${this.apiUrl}?busqueda=${texto}`);
  }

  obtenerPorId(id: number): Observable<Puesto> {
    return this.http.get<Puesto>(`${this.apiUrl}/${id}`);
  }

  crear(datos: PuestoForm): Observable<Puesto> {
    return this.http.post<Puesto>(this.apiUrl, datos);
  }

  actualizar(id: number, datos: PuestoForm): Observable<Puesto> {
    return this.http.put<Puesto>(`${this.apiUrl}/${id}`, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
