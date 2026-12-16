import { Component, OnInit, computed, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReporteService } from '../../../services/reporte';
import { FiltrosRecibo, Recibo, ReciboResumen } from '../../../models/reporte';
import {
  claseEstado,
  etiquetaEstadoPago,
  etiquetaMetodo,
  etiquetaPeriodo,
  guardarArchivo,
  mensajeDeErrorBlob,
} from '../formato';

const POR_PAGINA = 12;
const FILTROS_VACIOS: FiltrosRecibo = { busqueda: '', desde: '', hasta: '', metodo: '', estado: '' };

@Component({
  selector: 'app-recibos',
  imports: [CommonModule],
  templateUrl: './recibos.html',
  styleUrls: ['../reportes-comun.css', './recibos.css'],
})
export class Recibos implements OnInit {
  // Recibo que debe abrirse al entrar (viene del estado de cuenta)
  abrirId = input<number | null>(null);

  filtros = signal<FiltrosRecibo>({ ...FILTROS_VACIOS });
  lista = signal<ReciboResumen[]>([]);
  pagina = signal(0);
  cargando = signal(false);

  recibo = signal<Recibo | null>(null);
  cargandoRecibo = signal(false);
  generandoPdf = signal(false);
  error = signal<string | null>(null);

  readonly metodos = [
    { valor: '', texto: 'Todos' },
    { valor: 'EFECTIVO', texto: 'Efectivo' },
    { valor: 'YAPE', texto: 'Yape' },
    { valor: 'PLIN', texto: 'Plin' },
    { valor: 'TRANSFERENCIA', texto: 'Transferencia' },
  ];
  readonly estados = [
    { valor: '', texto: 'Todos' },
    { valor: 'EMITIDO', texto: 'Emitidos' },
    { valor: 'ANULADO', texto: 'Anulados' },
  ];

  readonly etiquetaMetodo = etiquetaMetodo;
  readonly etiquetaEstadoPago = etiquetaEstadoPago;
  readonly etiquetaPeriodo = etiquetaPeriodo;
  readonly claseEstado = claseEstado;

  totalPaginas = computed(() => Math.max(1, Math.ceil(this.lista().length / POR_PAGINA)));
  visibles = computed(() => {
    const desde = this.pagina() * POR_PAGINA;
    return this.lista().slice(desde, desde + POR_PAGINA);
  });
  hayFiltros = computed(() => Object.values(this.filtros()).some((v) => v !== ''));

  private peticion = 0;
  private espera: ReturnType<typeof setTimeout> | null = null;

  constructor(private reporteService: ReporteService) {}

  ngOnInit(): void {
    this.cargarLista();
    const id = this.abrirId();
    if (id !== null) {
      this.abrir(id);
    }
  }

  cambiar(campo: keyof FiltrosRecibo, evento: Event): void {
    const valor = (evento.target as HTMLInputElement | HTMLSelectElement).value;
    this.filtros.update((f) => ({ ...f, [campo]: valor }));
    if (campo === 'busqueda') {
      // Espera a que termine de escribir para no consultar en cada tecla
      if (this.espera) clearTimeout(this.espera);
      this.espera = setTimeout(() => this.cargarLista(), 350);
    } else {
      this.cargarLista();
    }
  }

  limpiar(): void {
    this.filtros.set({ ...FILTROS_VACIOS });
    this.cargarLista();
  }

  cambiarPagina(delta: number): void {
    this.pagina.update((p) => Math.min(this.totalPaginas() - 1, Math.max(0, p + delta)));
  }

  abrir(id: number): void {
    this.cargandoRecibo.set(true);
    this.error.set(null);
    this.reporteService.recibo(id).subscribe({
      next: (recibo) => {
        this.recibo.set(recibo);
        this.cargandoRecibo.set(false);
      },
      error: (err) => {
        this.cargandoRecibo.set(false);
        this.error.set(err?.error?.message || 'No se pudo abrir el recibo.');
      },
    });
  }

  volver(): void {
    this.recibo.set(null);
    this.error.set(null);
  }

  imprimir(): void {
    window.print();
  }

  descargarPdf(recibo: Recibo): void {
    this.generandoPdf.set(true);
    this.error.set(null);
    this.reporteService.reciboPdf(recibo.id).subscribe({
      next: (pdf) => {
        this.generandoPdf.set(false);
        guardarArchivo(pdf, `recibo-${recibo.numero}.pdf`);
      },
      error: async (err) => {
        this.generandoPdf.set(false);
        this.error.set(await mensajeDeErrorBlob(err, 'No se pudo generar el PDF. Verifica que el backend esté corriendo.'));
      },
    });
  }

  private cargarLista(): void {
    const id = ++this.peticion;
    this.cargando.set(true);
    this.reporteService.recibos(this.filtros()).subscribe({
      next: (lista) => {
        if (id !== this.peticion) return;
        this.lista.set(lista);
        this.pagina.set(0);
        this.cargando.set(false);
      },
      error: (err) => {
        if (id !== this.peticion) return;
        this.lista.set([]);
        this.cargando.set(false);
        this.error.set(err?.error?.message || 'No se pudo cargar la lista de recibos. Verifica que el backend esté corriendo.');
      },
    });
  }
}
