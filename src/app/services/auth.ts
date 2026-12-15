import { Injectable,computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Sesion } from '../models/sesion';


const STORAGE_KEY = 'sigec_sesion';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth';
  private sesion = signal<Sesion | null>(this.leerSesion());

  constructor(private http: HttpClient) {}

  usuario = this.sesion.asReadonly();
  esAdmin = computed(() => this.usuario()?.rol === 'ADMIN');

  iniciarSesion(username: string, password: string): Observable<Sesion> {
    return this.http
      .post<Sesion>(`${this.apiUrl}/login`, { username, password })
      .pipe(tap((datos) => this.guardarSesion(datos)));
  }

  cerrarSesion(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.sesion.set(null);
  }

  estaAutenticado(): boolean {
    return !!this.sesion()?.token;
  }

  token(): string | null {
    return this.sesion()?.token ?? null;
  }

  private guardarSesion(datos: Sesion): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(datos));
    this.sesion.set(datos);
  }

  private leerSesion(): Sesion | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as Sesion;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }
}
