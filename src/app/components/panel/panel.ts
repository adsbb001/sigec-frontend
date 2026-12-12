import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { Socio } from '../../models/socio';
import { Puesto } from '../../models/puesto';
import { Cargo } from '../../models/cargo';
import { Pago } from '../../models/pago';
import { SocioService } from '../../services/socio';
import { PuestoService } from '../../services/puesto';
import { CargoService } from '../../services/cargo';
import { PagoService } from '../../services/pago';

@Component({
  selector: 'app-panel',
  imports: [CommonModule],
  templateUrl: './panel.html',
  styleUrl: './panel.css',
})
export class Panel implements OnInit {
  socios = signal<Socio[]>([]);
  puestos = signal<Puesto[]>([]);
  cargosPendientes = signal<Cargo[]>([]);
  pagos = signal<Pago[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);

  constructor(
    private socioService: SocioService,
    private puestoService: PuestoService,
    private cargoService: CargoService,
    private pagoService: PagoService,
  ) {}

  ngOnInit(): void {
    forkJoin({
      socios: this.socioService.listar(),
      puestos: this.puestoService.listar(),
      cargos: this.cargoService.listarPendientes(),
      pagos: this.pagoService.listar(),
    }).subscribe({
      next: (r) => {
        this.socios.set(r.socios);
        this.puestos.set(r.puestos);
        this.cargosPendientes.set(r.cargos);
        this.pagos.set(r.pagos);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los datos del panel');
        this.cargando.set(false);
      },
    });
  }

  // KPIs
  totalPuestos = computed(() => this.puestos().filter((p) => p.activo).length);
  puestosAsociacion = computed(
    () => this.puestos().filter((p) => p.activo && p.tipoDueno === 'ASOCIACION').length,
  );
  totalSocios = computed(() => this.socios().filter((s) => s.activo && s.totalPuestos > 0).length);
  porCobrar = computed(() => this.cargosPendientes().reduce((s, c) => s + c.monto, 0));
  itemsPendientes = computed(() => this.cargosPendientes().length);
  pagosHoy = computed(() =>
    this.pagos().filter((p) => p.estado === 'EMITIDO' && p.fecha === this.hoy()),
  );
  cobradoHoy = computed(() => this.pagosHoy().reduce((s, p) => s + p.total, 0));

  // Alertas
  deudaAsociacion = computed(() =>
    this.cargosPendientes()
      .filter((c) => c.socioId === null)
      .reduce((s, c) => s + c.monto, 0),
  );
  periodoActual = computed(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  itemsVencidos = computed(
    () => this.cargosPendientes().filter((c) => c.periodo < this.periodoActual()).length,
  );

  // Top morosos: agrupa la deuda pendiente por dueño
  morosos = computed(() => {
    const mapa = new Map<string, { nombre: string; items: number; deuda: number }>();
    for (const c of this.cargosPendientes()) {
      const clave = c.socioId === null ? 'ASOC' : `S-${c.socioId}`;
      const nombre = c.socioId === null ? 'Asociación' : c.duenoNombre;
      const actual = mapa.get(clave) ?? { nombre, items: 0, deuda: 0 };
      actual.items++;
      actual.deuda += c.monto;
      mapa.set(clave, actual);
    }
    return Array.from(mapa.values())
      .sort((a, b) => b.deuda - a.deuda)
      .slice(0, 5);
  });

  // Recaudación de los últimos 6 meses
  recaudacion = computed(() => {
    const resultado: { mes: string; total: number }[] = [];
    const hoy = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
      const clave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const total = this.pagos()
        .filter((p) => p.estado === 'EMITIDO' && p.fecha.startsWith(clave))
        .reduce((s, p) => s + p.total, 0);
      resultado.push({ mes: clave, total });
    }
    return resultado;
  });
  maxRecaudacion = computed(() => Math.max(...this.recaudacion().map((m) => m.total), 1));

  private hoy(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
}
