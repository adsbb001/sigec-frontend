import { Component, computed, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from './services/auth';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private router = inject(Router);
  private auth = inject(AuthService);

  titulo = signal('Panel general');
  usuario = this.auth.usuario;
  esAdmin = this.auth.esAdmin;
  enLogin = signal(false);

  inicial = computed(() => {
    const nombre = this.usuario()?.nombre?.trim();
    return nombre ? nombre.charAt(0).toUpperCase() : 'U';
  });

  private titulos: Record<string, string> = {
    '/panel': 'Panel general',
    '/socios': 'Socios',
    '/puestos': 'Puestos',
    '/conceptos': 'Conceptos de cobro',
    '/cargos': 'Cargos emitidos',
    '/carga-masiva': 'Generación masiva de cargos',
    '/lotes': 'Lotes de emisión',
    '/caja': 'Caja — registrar pagos',
    '/reportes': 'Reportes',
    '/usuarios': 'Gestión de usuarios',
  };

  constructor() {
    this.actualizarVista(this.router.url);
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe((e) => {
      this.actualizarVista(e.urlAfterRedirects);
    });
  }

  private actualizarVista(urlCompleta: string): void {
    const url = urlCompleta.split('?')[0];
    this.enLogin.set(url === '/login');
    this.titulo.set(this.titulos[url] || 'SIGEC');
  }

  cerrarSesion(): void {
    this.auth.cerrarSesion();
    this.router.navigate(['/login']);
  }
}
