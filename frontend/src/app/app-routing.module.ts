import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';
import { AdminRedirectGuard } from './core/guards/admin-redirect.guard';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./features/public/public.module').then(m => m.PublicModule),
    canActivate: [AdminRedirectGuard]
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule)
  },
  {
    path: 'admin',
    loadChildren: () => import('./features/admin/admin.module').then(m => m.AdminModule),
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'admin' }
  },
  {
    path: 'landlord',
    loadChildren: () => import('./features/landlord/landlord.module').then(m => m.LandlordModule),
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'landlord' }
  },
  {
    path: 'tenant',
    loadChildren: () => import('./features/tenant/tenant.module').then(m => m.TenantModule),
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'tenant' }
  },
  {
    path: '**',
    redirectTo: ''
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    scrollPositionRestoration: 'top',
    enableTracing: false
  })],
  exports: [RouterModule]
})
export class AppRoutingModule { }

