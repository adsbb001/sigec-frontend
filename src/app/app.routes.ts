import { Routes } from '@angular/router';
import { SociosList } from './components/socios-list/socios-list';
import { PuestosList } from './components/puestos-list/puestos-list';
import { CajaCobrar } from './components/caja-cobrar/caja-cobrar';
import { ConceptosList } from './components/conceptos-list/conceptos-list';
import { CargosList } from './components/cargos-list/cargos-list';
import { CargaMasivaComponent } from './components/carga-masiva/carga-masiva';
import { LotesList } from './components/lotes-list/lotes-list';
import { Placeholder } from './components/placeholder/placeholder';
import { Panel } from './components/panel/panel';
import { Login } from './components/login/login';
import { UsuariosList } from './components/usuarios-list/usuarios-list';
import { authGuard, guestGuard,adminGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [guestGuard] },
  { path: '', redirectTo: 'panel', pathMatch: 'full' },
  { path: 'panel', component: Panel, canActivate: [authGuard] },
  { path: 'socios', component: SociosList, canActivate: [authGuard] },
  { path: 'puestos', component: PuestosList, canActivate: [authGuard] },
  { path: 'conceptos', component: ConceptosList, canActivate: [authGuard] },
  { path: 'cargos', component: CargosList, canActivate: [authGuard] },
  { path: 'carga-masiva', component: CargaMasivaComponent, canActivate: [authGuard] },
  { path: 'lotes', component: LotesList, canActivate: [authGuard] },
  { path: 'caja', component: CajaCobrar, canActivate: [authGuard] },
  {
    path: 'reportes',
    component: Placeholder,
    data: { titulo: 'Reportes' },
    canActivate: [authGuard],
  },
  { path: 'usuarios', component: UsuariosList, canActivate: [authGuard, adminGuard] },
  { path: '**', redirectTo: 'panel' },
];
