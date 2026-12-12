import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-placeholder',
  template: `
    <div class="card">
      <h2>{{ titulo }}</h2>
      <p class="suave">Módulo en construcción. Estará disponible pronto.</p>
    </div>
  `,
  styles: [
    `
      .card {
        background: #fff;
        border: 1px solid #e3e6ea;
        border-radius: 10px;
        padding: 20px;
      }
      .suave {
        color: #6b7280;
      }
    `,
  ],
})
export class Placeholder {
  private route = inject(ActivatedRoute);
  titulo = this.route.snapshot.data['titulo'] || 'Módulo';
}
