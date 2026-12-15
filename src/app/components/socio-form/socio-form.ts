import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Socio, SocioForm } from '../../models/socio';
import { SocioService } from '../../services/socio';

@Component({
  selector: 'app-socio-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './socio-form.html',
  styleUrl: './socio-form.css',
})
export class SocioFormComponent implements OnInit {
  @Input() socio: Socio | null = null;

  @Output() guardado = new EventEmitter<void>();
  @Output() cancelado = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private socioService = inject(SocioService);

  // Ahora es signal: al cambiar, la vista se actualiza
  mensajeError = signal('');

  formulario = this.fb.group({
    documento: ['', Validators.required],
    nombres: ['', Validators.required],
    telefono: [''],
  });

  get editando(): boolean {
    return this.socio !== null;
  }

  ngOnInit(): void {
    if (this.socio) {
      this.formulario.patchValue({
        documento: this.socio.documento,
        nombres: this.socio.nombres,
        telefono: this.socio.telefono,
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

    const datos = this.formulario.value as SocioForm;
    this.mensajeError.set('');

    const peticion = this.editando
      ? this.socioService.actualizar(this.socio!.id, datos)
      : this.socioService.crear(datos);

    peticion.subscribe({
      next: () => this.guardado.emit(),
      error: (err) => {
        this.mensajeError.set(err?.error?.message || 'Error al guardar el socio');
      },
    });
  }

  cancelar(): void {
    this.cancelado.emit();
  }
}
