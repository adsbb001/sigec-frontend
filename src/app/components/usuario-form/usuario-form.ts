import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Usuario } from '../../models/usuario';
import { UsuarioService } from '../../services/usuario';

@Component({
  selector: 'app-usuario-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './usuario-form.html',
  styleUrl: './usuario-form.css',
})
export class UsuarioFormComponent implements OnInit {
  @Input() usuario: Usuario | null = null;
  @Output() guardado = new EventEmitter<void>();
  @Output() cancelado = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private usuarioService = inject(UsuarioService);

  guardando = signal(false);
  error = signal<string | null>(null);
  esEdicion = signal(false);

  formulario = this.fb.group({
    username: ['', [Validators.required, Validators.maxLength(40)]],
    password: [''],
    nombreCompleto: ['', [Validators.required, Validators.maxLength(120)]],
    rol: ['TESORERO', [Validators.required]],
  });

  ngOnInit(): void {
    if (this.usuario) {
      this.esEdicion.set(true);
      this.formulario.patchValue({
        username: this.usuario.username,
        nombreCompleto: this.usuario.nombreCompleto,
        rol: this.usuario.rol,
      });
    }
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.value;

    if (!this.esEdicion() && (!valores.password || valores.password.trim() === '')) {
      this.error.set('La contraseña es obligatoria al crear un usuario.');
      return;
    }

    this.guardando.set(true);
    this.error.set(null);

    const datos = {
      username: valores.username?.trim() ?? '',
      password: valores.password ?? '',
      nombreCompleto: valores.nombreCompleto?.trim() ?? '',
      rol: valores.rol as 'ADMIN' | 'TESORERO',
    };

    const peticion = this.esEdicion()
      ? this.usuarioService.actualizar(this.usuario!.id, datos)
      : this.usuarioService.crear(datos);

    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.guardado.emit();
      },
      error: (err) => {
        this.guardando.set(false);
        this.error.set(err?.error?.message || 'No se pudo guardar el usuario.');
      },
    });
  }

  cancelar(): void {
    this.cancelado.emit();
  }
}
