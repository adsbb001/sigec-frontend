import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Cargo } from '../../models/cargo';
import { CargoService } from '../../services/cargo';
import { MetodoPago, Pago, PagoForm } from '../../models/pago';
import { PagoService } from '../../services/pago';
import { Socio } from '../../models/socio';
import { SocioService } from '../../services/socio';
import { inject } from '@angular/core';
import { AuthService } from '../../services/auth';

// TEMPORAL: usuario que cobra, hasta que haya login (2 = tesorero)
const USUARIO_ID = 2;

@Component({
  selector: 'app-caja-cobrar',
  imports: [CommonModule],
  templateUrl: './caja-cobrar.html',
  styleUrl: './caja-cobrar.css',
})
export class CajaCobrar implements OnInit {
  cargosPendientes = signal<Cargo[]>([]);
  todosSocios = signal<Socio[]>([]);
  recibosHoy = signal<Pago[]>([]);

  filtroDueno = signal('');
  seleccionados = signal<number[]>([]);
  metodo = signal<MetodoPago>('EFECTIVO');

  cargando = signal(false);
  mensajeError = signal('');
  mensajeExito = signal('');

  constructor(
    private cargoService: CargoService,
    private pagoService: PagoService,
    private socioService: SocioService,
  ) {}

  ngOnInit(): void {
    this.socioService.listar().subscribe({
      next: (datos) => this.todosSocios.set(datos),
    });
    this.cargarCargos();
    this.cargarRecibos();
  }

  auth = inject(AuthService);

  // Activos, o inactivos que aún tengan deuda pendiente
  sociosEnCaja = computed(() => {
    const cargos = this.cargosPendientes();
    return this.todosSocios().filter((s) => s.activo || cargos.some((c) => c.socioId === s.id));
  });

  cargarCargos(): void {
    this.cargando.set(true);
    this.cargoService.listarPendientes().subscribe({
      next: (datos) => {
        this.cargosPendientes.set(datos);
        this.cargando.set(false);
      },
      error: () => {
        this.mensajeError.set('No se pudieron cargar las deudas');
        this.cargando.set(false);
      },
    });
  }

  cargarRecibos(): void {
    this.pagoService.listarPorFecha(this.hoy()).subscribe({
      next: (datos) => this.recibosHoy.set(datos),
      error: () => this.mensajeError.set('No se pudieron cargar los recibos'),
    });
  }

  cargosFiltrados = computed(() => {
    const filtro = this.filtroDueno();
    if (!filtro) return [];
    if (filtro === 'ASOCIACION') return this.cargosPendientes().filter((c) => c.socioId === null);
    const socioId = Number(filtro);
    return this.cargosPendientes().filter((c) => c.socioId === socioId);
  });

  itemsSeleccionados = computed(() => {
    const ids = this.seleccionados();
    return this.cargosPendientes().filter((c) => ids.includes(c.id));
  });

  total = computed(() => this.itemsSeleccionados().reduce((s, c) => s + c.monto, 0));

  haySeleccion = computed(() => this.itemsSeleccionados().length > 0);

  estaSeleccionado(id: number): boolean {
    return this.seleccionados().includes(id);
  }

  toggleCargo(id: number, evento: Event): void {
    const checked = (evento.target as HTMLInputElement).checked;
    const actuales = this.seleccionados();
    this.seleccionados.set(checked ? [...actuales, id] : actuales.filter((x) => x !== id));
  }

  cambiarFiltro(evento: Event): void {
    this.filtroDueno.set((evento.target as HTMLSelectElement).value);
    this.seleccionados.set([]);
  }

  cambiarMetodo(evento: Event): void {
    this.metodo.set((evento.target as HTMLSelectElement).value as MetodoPago);
  }

  registrar(): void {
    if (!this.haySeleccion()) return;
    if (!confirm(`¿Confirmas cobrar S/ ${this.total().toFixed(2)}?`)) return;

    const datos: PagoForm = {
      cargoIds: this.seleccionados(),
      metodo: this.metodo(),
      usuarioId: USUARIO_ID,
    };
    this.mensajeError.set('');
    this.pagoService.registrar(datos).subscribe({
      next: (pago) => {
        this.mensajeExito.set(`Recibo ${pago.numero} registrado por S/ ${pago.total.toFixed(2)}`);
        this.seleccionados.set([]);
        this.cargarCargos();
        this.cargarRecibos();
      },
      error: (err) => this.mensajeError.set(err?.error?.message || 'Error al registrar el pago'),
    });
  }

  anularRecibo(pago: Pago): void {
    const motivo = prompt(`Motivo de anulación del recibo ${pago.numero}:`);
    if (motivo === null) return;
    if (!motivo.trim()) {
      this.mensajeError.set('Debes indicar un motivo de anulación');
      return;
    }
    this.pagoService.anular(pago.id, motivo, USUARIO_ID).subscribe({
      next: () => {
        this.mensajeExito.set(`Recibo ${pago.numero} anulado. Los ítems vuelven a pendiente.`);
        this.cargarCargos();
        this.cargarRecibos();
      },
      error: (err) => this.mensajeError.set(err?.error?.message || 'Error al anular el recibo'),
    });
  }

  private hoy(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
}
