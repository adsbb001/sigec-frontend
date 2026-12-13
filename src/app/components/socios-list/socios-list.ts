import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Socio } from '../../models/socio';
import { SocioService } from '../../services/socio';
import { SocioFormComponent } from '../socio-form/socio-form';

@Component({
  selector: 'app-socios-list',
  imports: [CommonModule, SocioFormComponent],
  templateUrl: './socios-list.html',
  styleUrl: './socios-list.css',
})
export class SociosList implements OnInit {
  // Estado de la vista
  socios = signal<Socio[]>([]);
  termino = signal('');
  cargando = signal(false);
  error = signal<string | null>(null);
  mostrarFormulario = signal(false);
  socioAEditar = signal<Socio | null>(null);

  // Paginación
  paginaActual = signal(0);
  tamanoPagina = signal(5);
  totalPaginas = signal(0);
  totalElementos = signal(0);

  paginas = computed(() => Array.from({ length: this.totalPaginas() }, (_, i) => i));
  esPrimera = computed(() => this.paginaActual() === 0);
  esUltima = computed(() => this.paginaActual() >= this.totalPaginas() - 1);

  constructor(private socioService: SocioService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.socioService
      .listarPaginado(this.termino(), this.paginaActual(), this.tamanoPagina())
      .subscribe({
        next: (pagina) => {
          // Si la página quedó fuera de rango (ej. desactivaste el último), retrocede
          if (pagina.page.totalPages > 0 && this.paginaActual() >= pagina.page.totalPages) {
            this.paginaActual.set(pagina.page.totalPages - 1);
            this.cargar();
            return;
          }
          this.socios.set(pagina.content);
          this.totalPaginas.set(pagina.page.totalPages);
          this.totalElementos.set(pagina.page.totalElements);
          this.cargando.set(false);
        },
        error: () => {
          this.error.set(
            'No se pudo conectar con el servidor. Verifica que el backend esté corriendo.',
          );
          this.cargando.set(false);
        },
      });
  }

  alBuscar(evento: Event): void {
    const valor = (evento.target as HTMLInputElement).value;
    this.termino.set(valor);
    this.paginaActual.set(0); // al buscar, volver a la primera página
    this.cargar();
  }

  irAPagina(n: number): void {
    if (n < 0 || n >= this.totalPaginas()) return;
    this.paginaActual.set(n);
    this.cargar();
  }

  anterior(): void {
    this.irAPagina(this.paginaActual() - 1);
  }
  siguiente(): void {
    this.irAPagina(this.paginaActual() + 1);
  }

  cambiarTamano(evento: Event): void {
    this.tamanoPagina.set(Number((evento.target as HTMLSelectElement).value));
    this.paginaActual.set(0);
    this.cargar();
  }

  desactivar(socio: Socio): void {
    if (!confirm(`¿Desactivar a ${socio.nombres}?`)) return;

    this.socioService.desactivar(socio.id).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo desactivar el socio.'),
    });
  }

  activar(socio: Socio): void {
    if (!confirm(`¿Activar a ${socio.nombres}?`)) return;

    this.socioService.activar(socio.id).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo activar el socio.'),
    });
  }

  nuevo(): void {
    this.socioAEditar.set(null); // null = socio nuevo
    this.mostrarFormulario.set(true);
  }

  editar(socio: Socio): void {
    this.socioAEditar.set(socio); // pasamos el socio a editar
    this.mostrarFormulario.set(true);
  }

  alGuardar(): void {
    this.mostrarFormulario.set(false);
    this.cargar(); // refrescamos la tabla
  }

  alCancelar(): void {
    this.mostrarFormulario.set(false);
  }
}
