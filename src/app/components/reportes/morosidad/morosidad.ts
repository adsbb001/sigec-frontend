import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReporteService } from '../../../services/reporte';
import { FilaMorosidad, Morosidad } from '../../../models/reporte';
import { etiquetaPeriodo } from '../formato';

@Component({
  selector: 'app-morosidad',
  imports: [CommonModule],
  templateUrl: './morosidad.html',
  styleUrls: ['../reportes-comun.css', './morosidad.css'],
})
export class MorosidadResumen implements OnInit {
  datos = signal<Morosidad | null>(null);
  cargando = signal(false);
  error = signal<string | null>(null);

  readonly etiquetaPeriodo = etiquetaPeriodo;

  constructor(private reporteService: ReporteService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);
    this.reporteService.morosidad().subscribe({
      next: (datos) => {
        this.datos.set(datos);
        this.cargando.set(false);
      },
      error: (err) => {
        this.datos.set(null);
        this.error.set(err?.error?.message || 'No se pudo cargar la morosidad. Verifica que el backend esté corriendo.');
        this.cargando.set(false);
      },
    });
  }

  imprimir(): void {
    window.print();
  }

  // La barra más larga de cada bloque ocupa todo el ancho
  ancho(fila: FilaMorosidad, filas: FilaMorosidad[]): number {
    const mayor = Math.max(0, ...filas.map((f) => f.porcentaje));
    return mayor > 0 ? (fila.porcentaje / mayor) * 100 : 0;
  }
}
