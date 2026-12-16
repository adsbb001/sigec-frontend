import { Component, OnInit, computed, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReporteService } from '../../../services/reporte';
import { DimensionRecaudacion, FilaRecaudacion, Recaudacion } from '../../../models/reporte';
import { etiquetaPeriodo, fechaCorta, fechaIso } from '../formato';

interface Textos {
  titulo: string;
  descripcion: string;
  columna: string;
  cantidad: string;
}

const TEXTOS: Record<DimensionRecaudacion, Textos> = {
  periodo: {
    titulo: 'Recaudación por período',
    descripcion: 'Cuánto se cobró en cada mes, según la fecha del recibo.',
    columna: 'Período',
    cantidad: 'Recibos',
  },
  metodo: {
    titulo: 'Recaudación por método de pago',
    descripcion: 'Cuánto se cobró con cada medio de pago.',
    columna: 'Método de pago',
    cantidad: 'Recibos',
  },
  concepto: {
    titulo: 'Recaudación por concepto',
    descripcion: 'Cuánto se cobró por cada concepto de cobro.',
    columna: 'Concepto',
    cantidad: 'Ítems cobrados',
  },
};

@Component({
  selector: 'app-recaudacion',
  imports: [CommonModule],
  templateUrl: './recaudacion.html',
  styleUrls: ['../reportes-comun.css', './recaudacion.css'],
})
export class RecaudacionResumen implements OnInit {
  dimension = input.required<DimensionRecaudacion>();

  desde = signal('');
  hasta = signal('');
  datos = signal<Recaudacion | null>(null);
  cargando = signal(false);
  error = signal<string | null>(null);

  readonly fechaCorta = fechaCorta;

  textos = computed(() => TEXTOS[this.dimension()]);

  // La barra más larga ocupa todo el ancho; las demás se miden contra ella
  mayor = computed(() => Math.max(0, ...(this.datos()?.filas ?? []).map((f) => f.porcentaje)));

  rangoTexto = computed(() => {
    const d = this.desde();
    const h = this.hasta();
    if (!d && !h) return 'Todos los recibos';
    if (d && h) return `Del ${fechaCorta(d)} al ${fechaCorta(h)}`;
    return d ? `Desde el ${fechaCorta(d)}` : `Hasta el ${fechaCorta(h)}`;
  });

  private peticion = 0;

  constructor(private reporteService: ReporteService) {}

  ngOnInit(): void {
    this.esteAnio();
  }

  cambiar(campo: 'desde' | 'hasta', evento: Event): void {
    const valor = (evento.target as HTMLInputElement).value;
    (campo === 'desde' ? this.desde : this.hasta).set(valor);
    this.cargar();
  }

  // ---- Atajos de rango
  esteMes(): void {
    const hoy = new Date();
    this.fijar(new Date(hoy.getFullYear(), hoy.getMonth(), 1), hoy);
  }

  ultimosTresMeses(): void {
    const hoy = new Date();
    this.fijar(new Date(hoy.getFullYear(), hoy.getMonth() - 2, 1), hoy);
  }

  esteAnio(): void {
    const hoy = new Date();
    this.fijar(new Date(hoy.getFullYear(), 0, 1), hoy);
  }

  todo(): void {
    this.desde.set('');
    this.hasta.set('');
    this.cargar();
  }

  etiqueta(fila: FilaRecaudacion): string {
    return this.dimension() === 'periodo' ? etiquetaPeriodo(fila.clave) : fila.etiqueta;
  }

  ancho(fila: FilaRecaudacion): number {
    const mayor = this.mayor();
    return mayor > 0 ? (fila.porcentaje / mayor) * 100 : 0;
  }

  imprimir(): void {
    window.print();
  }

  private fijar(desde: Date, hasta: Date): void {
    this.desde.set(fechaIso(desde));
    this.hasta.set(fechaIso(hasta));
    this.cargar();
  }

  private cargar(): void {
    const id = ++this.peticion;
    this.cargando.set(true);
    this.error.set(null);
    this.reporteService.recaudacion(this.dimension(), this.desde(), this.hasta()).subscribe({
      next: (datos) => {
        if (id !== this.peticion) return;
        this.datos.set(datos);
        this.cargando.set(false);
      },
      error: (err) => {
        if (id !== this.peticion) return;
        this.datos.set(null);
        this.error.set(err?.error?.message || 'No se pudo cargar el resumen. Verifica que el backend esté corriendo.');
        this.cargando.set(false);
      },
    });
  }
}
