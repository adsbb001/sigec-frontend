import { Component, signal } from '@angular/core';
import { EstadoCuentaSocio } from './estado-cuenta/estado-cuenta';
import { Recibos } from './recibos/recibos';
import { RecaudacionResumen } from './recaudacion/recaudacion';
import { MorosidadResumen } from './morosidad/morosidad';

type Pestana = 'estado-cuenta' | 'recibos' | 'periodo' | 'metodo' | 'concepto' | 'morosidad';

interface OpcionPestana {
  clave: Pestana;
  nombre: string;
}

@Component({
  selector: 'app-reportes',
  imports: [EstadoCuentaSocio, Recibos, RecaudacionResumen, MorosidadResumen],
  templateUrl: './reportes.html',
  styleUrl: './reportes.css',
})
export class Reportes {
  // Consultas puntuales: un socio o un recibo
  readonly consultas: OpcionPestana[] = [
    { clave: 'estado-cuenta', nombre: 'Estado de cuenta' },
    { clave: 'recibos', nombre: 'Recibos' },
  ];

  // Resúmenes: solo datos agregados
  readonly resumenes: OpcionPestana[] = [
    { clave: 'periodo', nombre: 'Recaudación por período' },
    { clave: 'metodo', nombre: 'Por método de pago' },
    { clave: 'concepto', nombre: 'Por concepto' },
    { clave: 'morosidad', nombre: 'Morosidad' },
  ];

  activa = signal<Pestana>('estado-cuenta');
  // Recibo que se abre al llegar desde el estado de cuenta
  reciboAbierto = signal<number | null>(null);

  elegir(clave: Pestana): void {
    this.reciboAbierto.set(null);
    this.activa.set(clave);
  }

  verRecibo(id: number): void {
    this.reciboAbierto.set(id);
    this.activa.set('recibos');
  }
}
