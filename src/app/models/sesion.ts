export type Rol = 'ADMIN' | 'TESORERO';

export interface Sesion {
  id: number;
  token: string;
  username: string;
  rol: Rol;
  nombre: string;
}
