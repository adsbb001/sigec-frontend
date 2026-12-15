import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Usuario } from '../../models/usuario';
import { UsuarioService } from '../../services/usuario';
import { UsuarioFormComponent } from '../usuario-form/usuario-form';

@Component({
  selector: 'app-usuarios-list',
  imports: [CommonModule, UsuarioFormComponent],
  templateUrl: './usuarios-list.html',
  styleUrl: './usuarios-list.css',
})
export class UsuariosList implements OnInit {
  usuarios = signal<Usuario[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  mostrarFormulario = signal(false);
  usuarioAEditar = signal<Usuario | null>(null);

  constructor(private usuarioService: UsuarioService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.usuarioService.listar().subscribe({
      next: (datos) => {
        this.usuarios.set(datos);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar la lista de usuarios.');
        this.cargando.set(false);
      },
    });
  }

  nuevo(): void {
    this.usuarioAEditar.set(null);
    this.mostrarFormulario.set(true);
  }

  editar(usuario: Usuario): void {
    this.usuarioAEditar.set(usuario);
    this.mostrarFormulario.set(true);
  }

  alGuardar(): void {
    this.mostrarFormulario.set(false);
    this.cargar();
  }

  alCancelar(): void {
    this.mostrarFormulario.set(false);
  }

  desactivar(usuario: Usuario): void {
    if (!confirm(`¿Desactivar al usuario ${usuario.username}?`)) return;
    this.usuarioService.desactivar(usuario.id).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo desactivar el usuario.'),
    });
  }

  activar(usuario: Usuario): void {
    this.usuarioService.activar(usuario.id).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo activar el usuario.'),
    });
  }
}
