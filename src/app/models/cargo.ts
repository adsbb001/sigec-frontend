export type EstadoCargo = 'PENDIENTE' | 'PAGADO' | 'ANULADO';

export interface Cargo {
  id: number;
  puestoId: number;
  puestoCodigo: string;
  socioId: number | null;
  duenoNombre: string;
  conceptoId: number;
  conceptoNombre: string;
  loteId: number | null;
  periodo: string;
  monto: number;
  estado: EstadoCargo;
  fechaEmision: string;
  createdAt: string;
  anuladoAt: string | null;
  motivoAnulacion: string | null;
}

export interface CargoForm {
  puestoId: number;
  conceptoId: number;
  periodo: string; // formato AAAA-MM
  monto: number;
}