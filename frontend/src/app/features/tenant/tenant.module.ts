import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../shared/shared.module';
import { TenantRoutingModule } from './tenant-routing.module';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { BecomeLandlordComponent } from './components/become-landlord/become-landlord.component';

@NgModule({
  declarations: [
    DashboardComponent,
    BecomeLandlordComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    TenantRoutingModule
  ]
})
export class TenantModule { }

