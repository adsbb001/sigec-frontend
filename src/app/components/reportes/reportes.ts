import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReporteService } from '../../services/reporte';
import { ConceptoCobroService } from '../../services/concepto-cobro';
import { ConceptoCobro } from '../../models/concepto-cobro';
import {
  DefinicionReporte,
  FiltroReporte,
  OpcionFiltro,
  Reporte,
} from '../../models/reporte';
import { DEFINICIONES } from './definiciones';

@Component({
  selector: 'app-reportes',
  imports: [CommonModule],
  templateUrl: './reportes.html',
  styleUrl: './reportes.css',
})
export class Reportes implements OnInit {
  readonly definiciones = DEFINICIONES;

  definicion = signal<DefinicionReporte>(DEFINICIONES[0]);
  valores = signal<Record<string, string>>({});
  datos = signal<Reporte | null>(null);
  conceptos = signal<ConceptoCobro[]>([]);
  cargando = signal(false);
  generandoPdf = signal(false);
  error = signal<string | null>(null);

  private peticion = 0;

  opcionesConceptos = computed<OpcionFiltro[]>(() => [
    { valor: '', texto: 'Todos los conceptos' },
    ...this.conceptos().map((c) => ({ valor: String(c.id), texto: c.nombre })),
  ]);

  constructor(
    private reporteService: ReporteService,
    private conceptoService: ConceptoCobroService,
  ) {}

  ngOnInit(): void {
    this.valores.set(this.valoresIniciales(this.definicion()));
    this.cargarConceptos();
    this.cargar();
  }


  seleccionar(definicion: DefinicionReporte): void {
    if (definicion.clave === this.definicion().clave) {
      return;
    }
    this.definicion.set(definicion);
    this.valores.set(this.valoresIniciales(definicion));
    this.datos.set(null);
    this.cargar();
  }

  cambiar(clave: string, evento: Event): void {
    const valor = (evento.target as HTMLInputElement | HTMLSelectElement).value;
    this.valores.update((actuales) => ({ ...actuales, [clave]: valor }));
    this.cargar();
  }

  limpiar(): void {
    this.valores.set(this.valoresIniciales(this.definicion()));
    this.cargar();
  }

  opcionesDe(filtro: FiltroReporte): OpcionFiltro[] {
    return filtro.dinamico === 'conceptos' ? this.opcionesConceptos() : (filtro.opciones ?? []);
  }


  cargar(): void {
    const id = ++this.peticion;
    this.cargando.set(true);
    this.error.set(null);
    this.reporteService.obtener(this.definicion().clave, this.valores()).subscribe({
      next: (reporte) => {
        if (id !== this.peticion) return;
        this.datos.set(reporte);
        this.cargando.set(false);
      },
      error: (err) => {
        if (id !== this.peticion) return;
        this.datos.set(null);
        this.error.set(
          err?.error?.message || 'No se pudo cargar el reporte. Verifica que el backend esté corriendo.',
        );
        this.cargando.set(false);
      },
    });
  }

  private cargarConceptos(): void {
    this.conceptoService.listar().subscribe({
      next: (lista) => this.conceptos.set(lista),
      error: () => this.conceptos.set([]), // el filtro por concepto queda solo con "Todos"
    });
  }


  descargarPdf(): void {
    this.pedirPdf((pdf) => this.guardarArchivo(pdf));
  }

  verPdf(): void {
    const ventana = window.open('', '_blank');
    this.pedirPdf(
      (pdf) => {
        if (!ventana) {
          this.guardarArchivo(pdf);
          return;
        }
        const url = URL.createObjectURL(pdf);
        ventana.location.href = url;
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      },
      () => ventana?.close(),
    );
  }

  private pedirPdf(alRecibir: (pdf: Blob) => void, alFallar?: () => void): void {
    this.generandoPdf.set(true);
    this.error.set(null);
    this.reporteService.pdf(this.definicion().clave, this.valores()).subscribe({
      next: (pdf) => {
        this.generandoPdf.set(false);
        alRecibir(pdf);
      },
      error: async (err) => {
        this.generandoPdf.set(false);
        alFallar?.();
        this.error.set(await this.mensajeDeError(err));
      },
    });
  }

  private async mensajeDeError(err: any): Promise<string> {
    try {
      if (err?.error instanceof Blob) {
        const cuerpo = JSON.parse(await err.error.text());
        if (cuerpo?.message) return cuerpo.message;
      }
    } catch {
    }
    return 'No se pudo generar el PDF. Verifica que el backend esté corriendo.';
  }

  private guardarArchivo(pdf: Blob): void {
    const url = URL.createObjectURL(pdf);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `reporte-${this.definicion().clave}-${this.hoy()}.pdf`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }


  claseEstado(valor: string | number | null): string {
    switch (String(valor)) {
      case 'Activo':
      case 'Pagado':
      case 'Emitido':
        return 'b-ok';
      case 'Pendiente':
        return 'b-pend';
      case 'Inactivo':
      case 'Anulado':
        return 'b-mal';
      default:
        return 'b-neutro';
    }
  }

  private valoresIniciales(definicion: DefinicionReporte): Record<string, string> {
    const valores: Record<string, string> = {};
    for (const filtro of definicion.filtros) {
      valores[filtro.clave] = filtro.porDefecto === 'hoy' ? this.hoy() : '';
    }
    return valores;
  }

  private hoy(): string {
    const d = new Date();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mes}-${dia}`;
  }
}
