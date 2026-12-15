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

export const routes: Routes = [
  { path: '', redirectTo: 'panel', pathMatch: 'full' },
  { path: 'panel', component: Panel },
  { path: 'socios', component: SociosList },
  { path: 'puestos', component: PuestosList },
  { path: 'conceptos', component: ConceptosList },
  { path: 'cargos', component: CargosList },
  { path: 'carga-masiva', component: CargaMasivaComponent },
  { path: 'lotes', component: LotesList },
  { path: 'caja', component: CajaCobrar },
  { path: 'reportes', component: Placeholder, data: { titulo: 'Reportes' } },
  { path: '**', redirectTo: 'panel' },
];
