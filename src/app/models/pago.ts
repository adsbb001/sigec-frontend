export type MetodoPago = 'EFECTIVO' | 'YAPE' | 'PLIN' | 'TRANSFERENCIA';
export type EstadoPago = 'EMITIDO' | 'ANULADO';

export interface PagoDetalle {
  cargoId: number;
  puestoCodigo: string;
  socioNombre: string;
  conceptoNombre: string;
  periodo: string;
  monto: number;
}

export interface Pago {
  id: number;
  numero: string;
  fecha: string;
  metodo: MetodoPago;
  total: number;
  estado: EstadoPago;
  usuarioNombre: string;
  createdAt: string;
  anuladoAt: string | null;
  motivoAnulacion: string | null;
  detalles: PagoDetalle[];
}

// Lo que se envía para registrar un pago
export interface PagoForm {
  cargoIds: number[];
  metodo: MetodoPago;
  usuarioId: number;
}
