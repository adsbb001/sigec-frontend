import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoteEmision } from '../../models/lote-emision';
import { LoteEmisionService } from '../../services/lote-emision';

const USUARIO_ID = 2;

@Component({
  selector: 'app-lotes-list',
  imports: [CommonModule],
  templateUrl: './lotes-list.html',
  styleUrl: './lotes-list.css',
})
export class LotesList implements OnInit {
  lotes = signal<LoteEmision[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  mensajeExito = signal('');

  constructor(private loteService: LoteEmisionService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.loteService.listar().subscribe({
      next: (datos) => {
        this.lotes.set(datos);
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

  alcanceTexto(lote: LoteEmision): string {
    if (lote.alcance === 'SECCION') return `Sección: ${lote.seccion}`;
    if (lote.alcance === 'SOCIO') return `Socio: ${lote.socioNombre}`;
    return 'Todos los puestos';
  }

  anular(lote: LoteEmision): void {
    const motivo = prompt(
      `Motivo de anulación del lote #${lote.id} (${lote.conceptoNombre} · ${lote.periodo}).\n` +
        `Se anularán todos sus cargos pendientes:`,
    );
    if (motivo === null) return;
    if (!motivo.trim()) {
      this.error.set('Debes indicar un motivo de anulación');
      return;
    }

    this.error.set(null);
    this.mensajeExito.set('');
    this.loteService.anular(lote.id, motivo.trim(), USUARIO_ID).subscribe({
      next: () => {
        this.mensajeExito.set(`Lote #${lote.id} anulado.`);
        this.cargar();
      },
      error: (err) => this.error.set(err?.error?.message || 'No se pudo anular el lote'),
    });
  }
}