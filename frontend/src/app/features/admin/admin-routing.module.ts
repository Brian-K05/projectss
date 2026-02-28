import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';

const routes: Routes = [
  {
    path: 'dashboard',
    component: DashboardComponent
  },
  {
    path: 'landlords',
    component: DashboardComponent
  },
  {
    path: 'users',
    component: DashboardComponent
  },
  {
    path: 'properties',
    component: DashboardComponent
  },
  {
    path: 'requests',
    component: DashboardComponent
  },
  {
    path: 'bids',
    component: DashboardComponent
  },
  {
    path: 'reports',
    component: DashboardComponent
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }

