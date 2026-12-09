import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SociosList} from './components/socios-list/socios-list';
import { PuestosList } from './components/puestos-list/puestos-list';

@Component({
  imports: [SociosList, PuestosList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('sigec-frontend');

  // Vista que se muestra ahora mismo (temporal, hasta tener el layout)
  vistaActual = signal<'socios' | 'puestos'>('socios');
}
