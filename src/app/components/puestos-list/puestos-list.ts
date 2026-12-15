import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Puesto } from '../../models/puesto';
import { PuestoService } from '../../services/puesto';
import { PuestoFormComponent } from '../puesto-form/puesto-form';

@Component({
  selector: 'app-puestos-list',
  imports: [CommonModule,PuestoFormComponent],
  templateUrl: './puestos-list.html',
  styleUrl: './puestos-list.css',
})
export class PuestosList implements OnInit {
  puestos = signal<Puesto[]>([]);
  termino = signal('');
  cargando = signal(false);
  error = signal<string | null>(null);
  mostrarFormulario = signal(false);
  puestoAEditar = signal<Puesto | null>(null);

  constructor(private puestoService: PuestoService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    const texto = this.termino().trim();
    const peticion = texto ? this.puestoService.buscar(texto) : this.puestoService.listar();

    peticion.subscribe({
      next: (datos) => {
        this.puestos.set(datos);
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

  alBuscar(evento: Event): void {
    this.termino.set((evento.target as HTMLInputElement).value);
    this.cargar();
  }

  // Se implementan en la Parte 2 (formulario)
  nuevo(): void {
    this.puestoAEditar.set(null);
    this.mostrarFormulario.set(true);
  }

  editar(puesto: Puesto): void {
    this.puestoAEditar.set(puesto);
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
