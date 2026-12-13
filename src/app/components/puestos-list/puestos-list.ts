import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Puesto } from '../../models/puesto';
import { PuestoService } from '../../services/puesto';
import { PuestoFormComponent } from '../puesto-form/puesto-form';

@Component({
  selector: 'app-puestos-list',
  imports: [CommonModule, PuestoFormComponent],
  templateUrl: './puestos-list.html',
  styleUrl: './puestos-list.css',
})
export class PuestosList implements OnInit {
  puestos = signal<Puesto[]>([]);
  termino = signal('');
  cargando = signal(false);
  error = signal<string | null>(null);
  mostrarFormulario = signal(false);
  puestoAEditar = signal<Puesto | null>(null);

  // Paginación
  paginaActual = signal(0);
  tamanoPagina = signal(5);
  totalPaginas = signal(0);
  totalElementos = signal(0);

  paginas = computed(() => Array.from({ length: this.totalPaginas() }, (_, i) => i));
  esPrimera = computed(() => this.paginaActual() === 0);
  esUltima = computed(() => this.paginaActual() >= this.totalPaginas() - 1);

  constructor(private puestoService: PuestoService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.puestoService
      .listarPaginado(this.termino(), this.paginaActual(), this.tamanoPagina())
      .subscribe({
        next: (pagina) => {
          if (pagina.page.totalPages > 0 && this.paginaActual() >= pagina.page.totalPages) {
            this.paginaActual.set(pagina.page.totalPages - 1);
            this.cargar();
            return;
          }
          this.puestos.set(pagina.content);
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
    this.termino.set((evento.target as HTMLInputElement).value);
    this.paginaActual.set(0);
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

  nuevo(): void {
    this.puestoAEditar.set(null);
    this.mostrarFormulario.set(true);
  }

  editar(puesto: Puesto): void {
    this.puestoAEditar.set(puesto);
    this.mostrarFormulario.set(true);
  }

  alGuardar(): void {
    this.mostrarFormulario.set(false);
    this.cargar();
  }

  alCancelar(): void {
    this.mostrarFormulario.set(false);
  }
}
