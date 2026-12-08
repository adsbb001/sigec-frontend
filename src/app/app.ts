import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SociosList } from './components/socios-list/socios-list';

@Component({
  imports: [SociosList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('sigec-frontend');
}
