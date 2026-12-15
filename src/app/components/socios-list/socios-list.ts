import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Socio } from '../../models/socio';
import { SocioService } from '../../services/socio';
import { SocioFormComponent } from '../socio-form/socio-form';


@Component({
  selector: 'app-socios-list',
  imports: [CommonModule,SocioFormComponent],
  templateUrl: './socios-list.html',
  styleUrl: './socios-list.css',
})
export class SociosList implements OnInit {
  // Estado de la vista
  socios = signal<Socio[]>([]);
  termino = signal('');
  cargando = signal(false);
  error = signal<string | null>(null);
  mostrarFormulario = signal(false);
  socioAEditar = signal<Socio | null>(null);

  constructor(private socioService: SocioService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    const texto = this.termino().trim();
    const peticion = texto ? this.socioService.buscar(texto) : this.socioService.listar();

    peticion.subscribe({
      next: (datos) => {
        this.socios.set(datos);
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
    const valor = (evento.target as HTMLInputElement).value;
    this.termino.set(valor);
    this.cargar();
  }

  desactivar(socio: Socio): void {
    if (!confirm(`¿Desactivar a ${socio.nombres}?`)) return;

    this.socioService.desactivar(socio.id).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo desactivar el socio.'),
    });
  }

  activar(socio: Socio): void {
    if (!confirm(`¿Activar a ${socio.nombres}?`)) return;

    this.socioService.activar(socio.id).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No se pudo activar el socio.'),
    });
  }

  // Se implementan en el Bloque 4 (formulario)
  // Ahora sí hacen algo
  nuevo(): void {
    this.socioAEditar.set(null); // null = socio nuevo
    this.mostrarFormulario.set(true);
  }

  editar(socio: Socio): void {
    this.socioAEditar.set(socio); // pasamos el socio a editar
    this.mostrarFormulario.set(true);
  }

  alGuardar(): void {
    this.mostrarFormulario.set(false);
    this.cargar(); // refrescamos la tabla
  }

  alCancelar(): void {
    this.mostrarFormulario.set(false);
  }
}
