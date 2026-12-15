export type TipoDueno = 'SOCIO' | 'ASOCIACION';

// Equivale al PuestoResponse del backend
export interface Puesto {
  id: number;
  codigo: string;
  seccion: string;
  tipoDueno: TipoDueno;
  socioId: number | null;
  socioNombre: string | null;
  activo: boolean;
  createdAt: string;
  updatedAt: string | null;
  deudaPendiente: number;
}

// Equivale al PuestoRequest: lo que se envía al crear o editar
export interface PuestoForm {
  codigo: string;
  seccion: string;
  tipoDueno: TipoDueno;
  socioId: number | null;
}
