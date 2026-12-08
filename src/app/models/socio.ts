// Equivale al SocioResponse del backend
export interface Socio {
  id: number;
  documento: string;
  nombres: string;
  telefono: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string | null;
  totalPuestos: number;
  deudaPendiente: number;
}

// Equivale al SocioRequest del backend: lo que se envía al crear o editar
export interface SocioForm {
  documento: string;
  nombres: string;
  telefono: string;
}
