export type AlcanceEmision = 'TODOS' | 'SECCION' | 'SOCIO';
export type EstadoLote = 'ACTIVO' | 'ANULADO';

export interface LoteEmision {
  id: number;
  conceptoId: number;
  conceptoNombre: string;
  periodo: string;
  monto: number;
  montoTotal: number;
  alcance: AlcanceEmision;
  seccion: string | null;
  socioId: number | null;
  socioNombre: string | null;
  creados: number;
  omitidos: number;
  estado: EstadoLote;
  usuarioId: number;
  usuarioNombre: string;
  createdAt: string;
  anuladoAt: string | null;
}

export interface PrevisualizacionEmision {
  puestosObjetivo: number;
  cargosACrear: number;
  omitidos: number;
  montoTotal: number;
}

export interface EmisionMasivaForm {
  conceptoId: number;
  periodo: string; 
  monto: number;
  alcance: AlcanceEmision;
  seccion: string | null;
  socioId: number | null;
  usuarioId: number;
}