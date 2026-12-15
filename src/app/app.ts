import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private router = inject(Router);
  titulo = signal('Panel general');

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
  };

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      const url = this.router.url.split('?')[0];
      this.titulo.set(this.titulos[url] || 'SIGEC');
    });
  }
}
