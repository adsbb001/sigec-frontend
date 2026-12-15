export type ClaveReporte = 'socios' | 'puestos' | 'conceptos' | 'cargos' | 'lotes' | 'caja';

export type FilaReporte = Record<string, string | number | null>;

export interface Reporte {
  titulo: string;
  filtros: string;
  generadoEn: string;
  resumen: Record<string, number>;
  filas: FilaReporte[];
}


export type TipoColumna = 'texto' | 'entero' | 'moneda' | 'estado';

export interface ColumnaReporte {
  campo: string;
  titulo: string;
  tipo?: TipoColumna;
  destacada?: boolean;
}

export interface ItemResumen {
  campo: string;
  titulo: string;
  tipo: 'entero' | 'moneda';
  tono?: 'ok' | 'acento' | 'alerta' | 'mal';
}

export type TipoFiltro = 'select' | 'mes' | 'fecha' | 'texto';

export interface OpcionFiltro {
  valor: string;
  texto: string;
}

export interface FiltroReporte {
  clave: string;
  etiqueta: string;
  tipo: TipoFiltro;
  opciones?: OpcionFiltro[];
  dinamico?: 'conceptos';
  placeholder?: string;
  porDefecto?: 'hoy';
}

export interface DefinicionReporte {
  clave: ClaveReporte;
  nombre: string;
  descripcion: string;
  filtros: FiltroReporte[];
  columnas: ColumnaReporte[];
  resumen: ItemResumen[];
}
