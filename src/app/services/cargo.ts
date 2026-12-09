import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cargo } from '../models/cargo';

@Injectable({ providedIn: 'root' })
export class CargoService {
  private apiUrl = 'http://localhost:8080/api/cargos';

  constructor(private http: HttpClient) {}

  listarPendientes(): Observable<Cargo[]> {
    return this.http.get<Cargo[]>(`${this.apiUrl}?estado=PENDIENTE`);
  }
}
