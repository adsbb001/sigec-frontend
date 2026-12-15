export interface Usuario {
  id: number;
  username: string;
  nombreCompleto: string;
  rol: 'ADMIN' | 'TESORERO';
  activo: boolean;
  createdAt: string;
}

export interface UsuarioForm {
  username: string;
  password: string; // vacía al editar = conservar la actual
  nombreCompleto: string;
  rol: 'ADMIN' | 'TESORERO';
}
