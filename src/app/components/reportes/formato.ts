import { EstadoCargo } from '../../models/cargo';
import { EstadoPago, MetodoPago } from '../../models/pago';

const METODOS: Record<MetodoPago, string> = {
  EFECTIVO: 'Efectivo',
  YAPE: 'Yape',
  PLIN: 'Plin',
  TRANSFERENCIA: 'Transferencia',
};

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre',
  'Octubre', 'Noviembre', 'Diciembre'];

export function etiquetaMetodo(metodo: string): string {
  return METODOS[metodo as MetodoPago] ?? metodo;
}

export function etiquetaEstadoPago(estado: EstadoPago): string {
  return estado === 'EMITIDO' ? 'Emitido' : 'Anulado';
}

export function etiquetaEstadoCargo(estado: EstadoCargo): string {
  return estado === 'PENDIENTE' ? 'Pendiente' : estado === 'PAGADO' ? 'Pagado' : 'Anulado';
}

// '2026-11' -> 'Noviembre 2026'
export function etiquetaPeriodo(periodo: string): string {
  const [anio, mes] = periodo.split('-');
  const nombre = MESES[Number(mes) - 1];
  return nombre ? `${nombre} ${anio}` : periodo;
}

export function claseEstado(estado: string): string {
  switch (estado) {
    case 'EMITIDO':
    case 'PAGADO':
      return 'b-ok';
    case 'PENDIENTE':
      return 'b-pend';
    case 'ANULADO':
      return 'b-mal';
    default:
      return 'b-neutro';
  }
}

// Fecha local en formato AAAA-MM-DD (lo que esperan los input type="date" y la API)
export function fechaIso(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

// '2026-12-14' -> '14/12/2026'
export function fechaCorta(iso: string): string {
  const [anio, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${anio}`;
}

export function guardarArchivo(contenido: Blob, nombre: string): void {
  const url = URL.createObjectURL(contenido);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Cuando la API falla al pedir un Blob, el mensaje viene dentro del Blob
export async function mensajeDeErrorBlob(err: any, porDefecto: string): Promise<string> {
  try {
    if (err?.error instanceof Blob) {
      const cuerpo = JSON.parse(await err.error.text());
      if (cuerpo?.message) return cuerpo.message;
    }
  } catch {
    // se usa el mensaje por defecto
  }
  return porDefecto;
}
