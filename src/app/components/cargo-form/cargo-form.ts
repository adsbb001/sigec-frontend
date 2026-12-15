import { Component, EventEmitter, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CargoForm } from '../../models/cargo';
import { Puesto } from '../../models/puesto';
import { ConceptoCobro } from '../../models/concepto-cobro';
import { CargoService } from '../../services/cargo';
import { PuestoService } from '../../services/puesto';
import { ConceptoCobroService } from '../../services/concepto-cobro';

@Component({
  selector: 'app-cargo-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './cargo-form.html',
  styleUrl: './cargo-form.css',
})
export class CargoFormComponent implements OnInit {
  @Output() guardado = new EventEmitter<void>();
  @Output() cancelado = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private cargoService = inject(CargoService);
  private puestoService = inject(PuestoService);
  private conceptoService = inject(ConceptoCobroService);

  mensajeError = signal('');
  puestos = signal<Puesto[]>([]);
  conceptos = signal<ConceptoCobro[]>([]);

  formulario = this.fb.group({
    puestoId: [null as number | null, Validators.required],
    conceptoId: [null as number | null, Validators.required],
    periodo: [
      this.periodoActual(),
      [Validators.required, Validators.pattern(/^\d{4}-(0[1-9]|1[0-2])$/)],
    ],
    monto: [null as number | null, [Validators.required, Validators.min(0.01)]],
  });

  ngOnInit(): void {
    // Puestos activos para el dropdown
    this.puestoService.listar().subscribe({
      next: (datos) => this.puestos.set(datos.filter((p) => p.activo)),
      error: () => this.mensajeError.set('No se pudo cargar la lista de puestos'),
    });

    // Conceptos activos para el dropdown
    this.conceptoService.listarActivos().subscribe({
      next: (datos) => this.conceptos.set(datos),
      error: () => this.mensajeError.set('No se pudo cargar la lista de conceptos'),
    });

    // Al elegir un concepto, se propone su monto sugerido
    this.formulario.get('conceptoId')?.valueChanges.subscribe((id) => {
      const concepto = this.conceptos().find((c) => c.id === id);
      if (concepto) {
        this.formulario.patchValue({
          monto: concepto.montoSugerido > 0 ? concepto.montoSugerido : null,
        });
      }
    });
  }

  campoInvalido(campo: string): boolean {
    const control = this.formulario.get(campo);
    return !!control && control.invalid && control.touched;
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const v = this.formulario.value;
    const datos: CargoForm = {
      puestoId: v.puestoId!,
      conceptoId: v.conceptoId!,
      periodo: v.periodo!,
      monto: Number(v.monto),
    };
    this.mensajeError.set('');

    this.cargoService.crear(datos).subscribe({
      next: () => this.guardado.emit(),
      error: (err) => this.mensajeError.set(err?.error?.message || 'Error al generar el cargo'),
    });
  }

  cancelar(): void {
    this.cancelado.emit();
  }

  // Mes actual en formato AAAA-MM
  private periodoActual(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }
}