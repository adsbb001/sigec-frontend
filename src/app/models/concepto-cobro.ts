export interface ConceptoCobro {
  id: number;
  nombre: string;
  descripcion: string | null;
  montoSugerido: number;
  activo: boolean;
  createdAt: string;
  updatedAt: string | null;
}


export interface ConceptoCobroForm {
  nombre: string;
  descripcion: string;
  montoSugerido: number;
}