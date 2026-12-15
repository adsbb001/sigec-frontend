import { Component, OnInit, signal } from '@angular/core';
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

  constructor(private conceptoService: ConceptoCobroService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.conceptoService.listar().subscribe({
      next: (datos) => {
        this.conceptos.set(datos);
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