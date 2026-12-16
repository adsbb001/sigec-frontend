import { EstadoCargo } from './cargo';
import { EstadoPago, MetodoPago } from './pago';

// ---- Estado de cuenta por socio
export interface EstadoCuenta {
  socio: {
    id: number;
    documento: string;
    nombres: string;
    telefono: string | null;
    activo: boolean;
  };
  generadoEn: string;
  totalGenerado: number;
  totalPagado: number;
  totalPendiente: number;
  totalAnulado: number;
  cargos: EstadoCuentaCargo[];
  recibos: EstadoCuentaRecibo[];
}

export interface EstadoCuentaCargo {
  periodo: string;
  concepto: string;
  puesto: string;
  estado: EstadoCargo;
  monto: number;
}

export interface EstadoCuentaRecibo {
  id: number;
  numero: string;
  fecha: string;
  metodo: MetodoPago;
  estado: EstadoPago;
  total: number;
}

// ---- Recibos
export interface ReciboResumen {
  id: number;
  numero: string;
  fecha: string;
  socio: string;
  metodo: MetodoPago;
  estado: EstadoPago;
  total: number;
}

export interface FiltrosRecibo {
  busqueda: string;
  desde: string;
  hasta: string;
  metodo: MetodoPago | '';
  estado: EstadoPago | '';
}

// Recibo de pago INTERNO (no es un comprobante SUNAT)
export interface Recibo {
  id: number;
  numero: string;
  fecha: string;
  emitidoEn: string | null;
  cajero: string;
  metodo: MetodoPago;
  estado: EstadoPago;
  total: number;
  anuladoEn: string | null;
  motivoAnulacion: string | null;
  socios: { documento: string; nombres: string }[];
  lineas: { concepto: string; puesto: string; periodo: string; monto: number }[];
}

// ---- Resúmenes
export type DimensionRecaudacion = 'periodo' | 'metodo' | 'concepto';

export interface Recaudacion {
  filtros: string;
  generadoEn: string;
  totalRecaudado: number;
  recibos: number;
  items: number;
  promedioPorRecibo: number;
  recibosAnulados: number;
  filas: FilaRecaudacion[];
}

export interface FilaRecaudacion {
  clave: string;
  etiqueta: string;
  cantidad: number;
  monto: number;
  porcentaje: number;
}

export interface FilaMorosidad {
  etiqueta: string;
  cargos: number;
  socios: number;
  monto: number;
  porcentaje: number;
}

export interface Morosidad {
  generadoEn: string;
  periodoActual: string;
  deudaVencida: number;
  deudaVigente: number;
  cargosVencidos: number;
  sociosMorosos: number;
  sociosActivos: number;
  tasaMorosidad: number;
  porAntiguedad: FilaMorosidad[];
  porConcepto: FilaMorosidad[];
  porSeccion: FilaMorosidad[];
}
