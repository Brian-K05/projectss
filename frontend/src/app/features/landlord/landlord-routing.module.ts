import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { PropertyFormComponent } from './components/property-form/property-form.component';

const routes: Routes = [
  {
    path: 'dashboard',
    component: DashboardComponent
  },
  {
    path: 'properties',
    component: DashboardComponent // Properties management - using dashboard for now
  },
  {
    path: 'properties/new',
    component: PropertyFormComponent
  },
  {
    path: 'properties/:id/edit',
    component: PropertyFormComponent
  },
  {
    path: 'rental-requests',
    component: DashboardComponent // Rental requests - using dashboard for now
  },
  {
    path: 'bids',
    component: DashboardComponent // Bids management - using dashboard for now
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
export class LandlordRoutingModule { }

