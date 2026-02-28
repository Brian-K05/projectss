import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminRedirectGuard } from '../../core/guards/admin-redirect.guard';
import { HomeComponent } from './components/home/home.component';
import { PropertyListComponent } from './components/property-list/property-list.component';
import { PropertyDetailComponent } from './components/property-detail/property-detail.component';
import { AboutComponent } from './components/about/about.component';
import { ContactComponent } from './components/contact/contact.component';

const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    canActivate: [AdminRedirectGuard]
  },
  {
    path: 'properties',
    component: PropertyListComponent,
    canActivate: [AdminRedirectGuard]
  },
  {
    path: 'properties/:id',
    component: PropertyDetailComponent,
    canActivate: [AdminRedirectGuard]
  },
  {
    path: 'about',
    component: AboutComponent,
    canActivate: [AdminRedirectGuard]
  },
  {
    path: 'contact',
    component: ContactComponent,
    canActivate: [AdminRedirectGuard]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PublicRoutingModule { }

