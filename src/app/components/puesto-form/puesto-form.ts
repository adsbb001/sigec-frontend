import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Puesto, PuestoForm, TipoDueno } from '../../models/puesto';
import { Socio } from '../../models/socio';
import { PuestoService } from '../../services/puesto';
import { SocioService } from '../../services/socio';

@Component({
  selector: 'app-puesto-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './puesto-form.html',
  styleUrl: './puesto-form.css',
})
export class PuestoFormComponent implements OnInit {
  @Input() puesto: Puesto | null = null;
  @Output() guardado = new EventEmitter<void>();
  @Output() cancelado = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private puestoService = inject(PuestoService);
  private socioService = inject(SocioService);

  mensajeError = signal('');
  socios = signal<Socio[]>([]);
  // Signal para mostrar/ocultar el selector de socio (seguro en zoneless)
  tipoDueno = signal<TipoDueno>('SOCIO');

  formulario = this.fb.group({
    codigo: [
      '',
      [
        Validators.required,
        Validators.maxLength(10),
        Validators.pattern(/^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$/),
      ],
    ],
    seccion: ['', [Validators.required, Validators.maxLength(60)]],
    tipoDueno: ['SOCIO' as TipoDueno, Validators.required],
    socioId: [null as number | null],
  });

  get editando(): boolean {
    return this.puesto !== null;
  }

  ngOnInit(): void {
    // Cargamos los socios activos para el dropdown
    this.socioService.listar().subscribe({
      next: (datos) => this.socios.set(datos.filter((s) => s.activo)),
      error: () => this.mensajeError.set('No se pudo cargar la lista de socios'),
    });

    if (this.puesto) {
      this.tipoDueno.set(this.puesto.tipoDueno);
      this.formulario.patchValue({
        codigo: this.puesto.codigo,
        seccion: this.puesto.seccion,
        tipoDueno: this.puesto.tipoDueno,
        socioId: this.puesto.socioId,
      });
    }
    this.actualizarValidacionSocio(this.tipoDueno());
  }

  alCambiarTipo(evento: Event): void {
    const valor = (evento.target as HTMLSelectElement).value as TipoDueno;
    this.tipoDueno.set(valor);
    this.formulario.get('tipoDueno')?.setValue(valor);
    this.actualizarValidacionSocio(valor);
  }

  // Si es SOCIO, el socio es obligatorio; si es ASOCIACION, se limpia
  private actualizarValidacionSocio(tipo: string): void {
    const control = this.formulario.get('socioId');
    if (tipo === 'SOCIO') {
      control?.setValidators([Validators.required]);
    } else {
      control?.setValue(null);
      control?.clearValidators();
    }
    control?.updateValueAndValidity();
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

    const datos = this.formulario.value as PuestoForm;
    this.mensajeError.set('');

    const peticion = this.editando
      ? this.puestoService.actualizar(this.puesto!.id, datos)
      : this.puestoService.crear(datos);

    peticion.subscribe({
      next: () => this.guardado.emit(),
      error: (err) => this.mensajeError.set(err?.error?.message || 'Error al guardar el puesto'),
    });
  }

  cancelar(): void {
    this.cancelado.emit();
  }
}
