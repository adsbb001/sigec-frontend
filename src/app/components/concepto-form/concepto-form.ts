import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConceptoCobro, ConceptoCobroForm } from '../../models/concepto-cobro';
import { ConceptoCobroService } from '../../services/concepto-cobro';

@Component({
  selector: 'app-concepto-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './concepto-form.html',
  styleUrl: './concepto-form.css',
})
export class ConceptoFormComponent implements OnInit {
  @Input() concepto: ConceptoCobro | null = null;

  @Output() guardado = new EventEmitter<void>();
  @Output() cancelado = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private conceptoService = inject(ConceptoCobroService);

  mensajeError = signal('');

  formulario = this.fb.group({
    nombre: ['', [Validators.required, Validators.maxLength(60)]],
    descripcion: ['', Validators.maxLength(200)],
    montoSugerido: [0 as number | null, [Validators.required, Validators.min(0)]],
  });

  get editando(): boolean {
    return this.concepto !== null;
  }

  ngOnInit(): void {
    if (this.concepto) {
      this.formulario.patchValue({
        nombre: this.concepto.nombre,
        descripcion: this.concepto.descripcion ?? '',
        montoSugerido: this.concepto.montoSugerido,
      });
    }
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
    const datos: ConceptoCobroForm = {
      nombre: (v.nombre ?? '').trim(),
      descripcion: (v.descripcion ?? '').trim(),
      montoSugerido: v.montoSugerido ?? 0,
    };
    this.mensajeError.set('');

    const peticion = this.editando
      ? this.conceptoService.actualizar(this.concepto!.id, datos)
      : this.conceptoService.crear(datos);

    peticion.subscribe({
      next: () => this.guardado.emit(),
      error: (err) => this.mensajeError.set(err?.error?.message || 'Error al guardar el concepto'),
    });
  }

  cancelar(): void {
    this.cancelado.emit();
  }
}