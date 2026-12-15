import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cargo, CargoForm, EstadoCargo } from '../models/cargo';
import { Pagina } from '../models/pagina';

@Injectable({ providedIn: 'root' })
export class CargoService {
  private apiUrl = 'http://localhost:8080/api/cargos';

  constructor(private http: HttpClient) {}

  // Lo usa la Caja
  listarPendientes(): Observable<Cargo[]> {
    return this.http.get<Cargo[]>(`${this.apiUrl}?estado=PENDIENTE`);
  }

  listar(estado: EstadoCargo | '' = '', periodo = ''): Observable<Cargo[]> {
    let params = new HttpParams();
    if (estado) params = params.set('estado', estado);
    if (periodo) params = params.set('periodo', periodo);
    return this.http.get<Cargo[]>(this.apiUrl, { params });
  }

  listarPaginado(
    estado: EstadoCargo | '',
    periodo: string,
    page: number,
    size: number,
  ): Observable<Pagina<Cargo>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (estado) params = params.set('estado', estado);
    if (periodo) params = params.set('periodo', periodo);
    return this.http.get<Pagina<Cargo>>(`${this.apiUrl}/paginado`, { params });
  }

  crear(datos: CargoForm): Observable<Cargo> {
    return this.http.post<Cargo>(this.apiUrl, datos);
  }

  anular(id: number, motivo: string, usuarioId: number): Observable<Cargo> {
    return this.http.patch<Cargo>(`${this.apiUrl}/${id}/anular`, { motivo, usuarioId });
  }
}