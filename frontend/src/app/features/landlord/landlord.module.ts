import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../shared/shared.module';
import { LandlordRoutingModule } from './landlord-routing.module';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { PropertyFormComponent } from './components/property-form/property-form.component';

@NgModule({
  declarations: [
    DashboardComponent,
    PropertyFormComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    LandlordRoutingModule
  ]
})
export class LandlordModule { }

