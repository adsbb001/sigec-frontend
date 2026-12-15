import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConceptoCobro } from '../../models/concepto-cobro';
import { ConceptoCobroService } from '../../services/concepto-cobro';
import { ConceptoFormComponent } from '../concepto-form/concepto-form';

@Component({
  selector: 'app-conceptos-list',
  imports: [CommonModule, ConceptoFormComponent],
  templateUrl: './conceptos-list.html',
  styleUrl: './conceptos-list.css',
})
export class ConceptosList implements OnInit {
  conceptos = signal<ConceptoCobro[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  mostrarFormulario = signal(false);
  conceptoAEditar = signal<ConceptoCobro | null>(null);

  // Paginación
  paginaActual = signal(0);
  tamanoPagina = signal(10);
  totalPaginas = signal(0);
  totalElementos = signal(0);

  paginas = computed(() => Array.from({ length: this.totalPaginas() }, (_, i) => i));
  esPrimera = computed(() => this.paginaActual() === 0);
  esUltima = computed(() => this.paginaActual() >= this.totalPaginas() - 1);

  constructor(private conceptoService: ConceptoCobroService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.conceptoService.listarPaginado(this.paginaActual(), this.tamanoPagina()).subscribe({
      next: (pagina) => {
        // Si la página quedó fuera de rango, retrocede
        if (pagina.page.totalPages > 0 && this.paginaActual() >= pagina.page.totalPages) {
          this.paginaActual.set(pagina.page.totalPages - 1);
          this.cargar();
          return;
        }
        this.conceptos.set(pagina.content);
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

  desactivar(concepto: ConceptoCobro): void {
    if (!confirm(`¿Desactivar el concepto "${concepto.nombre}"?`)) return;

    this.conceptoService.desactivar(concepto.id).subscribe({
      next: () => this.cargar(),
      error: (err) => this.error.set(err?.error?.message || 'No se pudo desactivar el concepto.'),
    });
  }

  activar(concepto: ConceptoCobro): void {
    if (!confirm(`¿Activar el concepto "${concepto.nombre}"?`)) return;

    this.conceptoService.activar(concepto.id).subscribe({
      next: () => this.cargar(),
      error: (err) => this.error.set(err?.error?.message || 'No se pudo activar el concepto.'),
    });
  }

  nuevo(): void {
    this.conceptoAEditar.set(null); // null = concepto nuevo
    this.mostrarFormulario.set(true);
  }

  editar(concepto: ConceptoCobro): void {
    this.conceptoAEditar.set(concepto);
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