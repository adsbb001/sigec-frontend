import { Component, OnInit, computed, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SocioService } from '../../../services/socio';
import { ReporteService } from '../../../services/reporte';
import { Socio } from '../../../models/socio';
import { EstadoCuenta } from '../../../models/reporte';
import { EstadoCargo } from '../../../models/cargo';
import {
  claseEstado,
  etiquetaEstadoCargo,
  etiquetaEstadoPago,
  etiquetaMetodo,
  etiquetaPeriodo,
} from '../formato';

@Component({
  selector: 'app-estado-cuenta',
  imports: [CommonModule],
  templateUrl: './estado-cuenta.html',
  styleUrls: ['../reportes-comun.css', './estado-cuenta.css'],
})
export class EstadoCuentaSocio implements OnInit {
  // Abre un recibo en la pestaña de Recibos
  verRecibo = output<number>();

  socios = signal<Socio[]>([]);
  texto = signal('');
  listaAbierta = signal(false);

  datos = signal<EstadoCuenta | null>(null);
  filtroEstado = signal<EstadoCargo | ''>('');
  cargando = signal(false);
  error = signal<string | null>(null);

  readonly estados: { valor: EstadoCargo | ''; texto: string }[] = [
    { valor: '', texto: 'Todos' },
    { valor: 'PENDIENTE', texto: 'Pendientes' },
    { valor: 'PAGADO', texto: 'Pagados' },
    { valor: 'ANULADO', texto: 'Anulados' },
  ];

  readonly etiquetaMetodo = etiquetaMetodo;
  readonly etiquetaEstadoPago = etiquetaEstadoPago;
  readonly etiquetaEstadoCargo = etiquetaEstadoCargo;
  readonly etiquetaPeriodo = etiquetaPeriodo;
  readonly claseEstado = claseEstado;

  private peticion = 0;

  coincidencias = computed(() => {
    const buscado = this.texto().trim().toLowerCase();
    const lista = this.socios();
    const filtrados = buscado
      ? lista.filter((s) => s.nombres.toLowerCase().includes(buscado) || s.documento.includes(buscado))
      : lista;
    return filtrados.slice(0, 8);
  });

  cargosVisibles = computed(() => {
    const datos = this.datos();
    const estado = this.filtroEstado();
    if (!datos) return [];
    return estado ? datos.cargos.filter((c) => c.estado === estado) : datos.cargos;
  });

  constructor(
    private socioService: SocioService,
    private reporteService: ReporteService,
  ) {}

  ngOnInit(): void {
    this.socioService.listar().subscribe({
      next: (lista) => this.socios.set(lista),
      error: () => this.error.set('No se pudo cargar la lista de socios. Verifica que el backend esté corriendo.'),
    });
  }

  escribir(evento: Event): void {
    this.texto.set((evento.target as HTMLInputElement).value);
    this.listaAbierta.set(true);
  }

  elegir(socio: Socio): void {
    this.texto.set(socio.nombres);
    this.listaAbierta.set(false);
    this.filtroEstado.set('');
    this.cargar(socio.id);
  }

  cantidad(estado: EstadoCargo | ''): number {
    const datos = this.datos();
    if (!datos) return 0;
    return estado ? datos.cargos.filter((c) => c.estado === estado).length : datos.cargos.length;
  }

  imprimir(): void {
    window.print();
  }

  private cargar(socioId: number): void {
    const id = ++this.peticion;
    this.cargando.set(true);
    this.error.set(null);
    this.reporteService.estadoCuenta(socioId).subscribe({
      next: (datos) => {
        if (id !== this.peticion) return;
        this.datos.set(datos);
        this.cargando.set(false);
      },
      error: (err) => {
        if (id !== this.peticion) return;
        this.datos.set(null);
        this.error.set(err?.error?.message || 'No se pudo cargar el estado de cuenta.');
        this.cargando.set(false);
      },
    });
  }
}
