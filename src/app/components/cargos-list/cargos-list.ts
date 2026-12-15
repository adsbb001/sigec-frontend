import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Cargo, EstadoCargo } from '../../models/cargo';
import { CargoService } from '../../services/cargo';
import { CargoFormComponent } from '../cargo-form/cargo-form';
import { CargaMasivaComponent } from '../carga-masiva/carga-masiva';

const USUARIO_ID = 2;

@Component({
  selector: 'app-cargos-list',
  imports: [CommonModule, CargoFormComponent, CargaMasivaComponent],
  templateUrl: './cargos-list.html',
  styleUrl: './cargos-list.css',
})
export class CargosList implements OnInit {
  cargos = signal<Cargo[]>([]);
  estado = signal<EstadoCargo | ''>('');
  periodo = signal('');
  texto = signal('');
  cargando = signal(false);
  error = signal<string | null>(null);
  mensajeExito = signal('');
  mostrarFormulario = signal(false);
  mostrarMasiva = signal(false);

  // Paginación
  paginaActual = signal(0);
  tamanoPagina = signal(10);
  totalPaginas = signal(0);
  totalElementos = signal(0);

  paginas = computed(() => Array.from({ length: this.totalPaginas() }, (_, i) => i));
  esPrimera = computed(() => this.paginaActual() === 0);
  esUltima = computed(() => this.paginaActual() >= this.totalPaginas() - 1);

  // Ojo: el texto solo filtra las filas de la página que se está viendo
  cargosFiltrados = computed(() => {
    const q = this.texto().trim().toLowerCase();
    if (!q) return this.cargos();
    return this.cargos().filter((c) =>
      `${c.puestoCodigo} ${c.duenoNombre} ${c.conceptoNombre}`.toLowerCase().includes(q),
    );
  });

  constructor(private cargoService: CargoService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.cargoService
      .listarPaginado(this.estado(), this.periodo(), this.paginaActual(), this.tamanoPagina())
      .subscribe({
        next: (pagina) => {
          // Si la página quedó fuera de rango (ej. anulaste el último del filtro), retrocede
          if (pagina.page.totalPages > 0 && this.paginaActual() >= pagina.page.totalPages) {
            this.paginaActual.set(pagina.page.totalPages - 1);
            this.cargar();
            return;
          }
          this.cargos.set(pagina.content);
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

  alCambiarEstado(evento: Event): void {
    this.estado.set((evento.target as HTMLSelectElement).value as EstadoCargo | '');
    this.paginaActual.set(0); // al filtrar, volver a la primera página
    this.cargar();
  }

  alCambiarPeriodo(evento: Event): void {
    this.periodo.set((evento.target as HTMLInputElement).value);
    this.paginaActual.set(0);
    this.cargar();
  }

  alBuscar(evento: Event): void {
    this.texto.set((evento.target as HTMLInputElement).value);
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

  anular(cargo: Cargo): void {
    const motivo = prompt(
      `Motivo de anulación del cargo #${cargo.id} (${cargo.conceptoNombre} · ${cargo.puestoCodigo}):`,
    );
    if (motivo === null) return;
    if (!motivo.trim()) {
      this.error.set('Debes indicar un motivo de anulación');
      return;
    }

    this.error.set(null);
    this.mensajeExito.set('');
    this.cargoService.anular(cargo.id, motivo.trim(), USUARIO_ID).subscribe({
      next: () => {
        this.mensajeExito.set(`Cargo #${cargo.id} anulado.`);
        this.cargar();
      },
      error: (err) => this.error.set(err?.error?.message || 'No se pudo anular el cargo'),
    });
  }

  nuevo(): void {
    this.mostrarFormulario.set(true);
  }

  alGuardar(): void {
    this.mostrarFormulario.set(false);
    this.mensajeExito.set('Cargo generado.');
    this.paginaActual.set(0); // los más nuevos salen primero
    this.cargar();
  }

  alCancelar(): void {
    this.mostrarFormulario.set(false);
  }

  abrirMasiva(): void {
    this.mostrarMasiva.set(true);
  }

  alGenerarMasiva(mensaje: string): void {
    this.mostrarMasiva.set(false);
    this.mensajeExito.set(mensaje);
    this.paginaActual.set(0);
    this.cargar();
  }

  alCancelarMasiva(): void {
    this.mostrarMasiva.set(false);
  }
}