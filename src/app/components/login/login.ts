import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  mensajeError = signal('');
  enviando = signal(false);

  formulario = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  campoInvalido(campo: string): boolean {
    const control = this.formulario.get(campo);
    return !!control && control.invalid && control.touched;
  }

  ingresar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { username, password } = this.formulario.getRawValue();
    this.mensajeError.set('');
    this.enviando.set(true);

    this.auth.iniciarSesion(username!, password!).subscribe({
      next: () => {
        this.enviando.set(false);
        this.router.navigate(['/panel']);
      },
      error: (err) => {
        this.enviando.set(false);
        if (err?.status === 401 || err?.status === 403) {
          this.mensajeError.set('Usuario o contraseña incorrectos');
        } else {
          this.mensajeError.set('No se pudo conectar con el servidor');
        }
      },
    });
  }
}
