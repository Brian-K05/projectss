import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { BecomeLandlordComponent } from './components/become-landlord/become-landlord.component';

const routes: Routes = [
  {
    path: 'dashboard',
    component: DashboardComponent
  },
  {
    path: 'requests',
    component: DashboardComponent // My rental requests - using dashboard for now
  },
  {
    path: 'bids',
    component: DashboardComponent // My bids - using dashboard for now
  },
  {
    path: 'become-landlord',
    component: BecomeLandlordComponent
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
export class TenantRoutingModule { }

