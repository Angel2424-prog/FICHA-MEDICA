import { Routes } from '@angular/router';
import { ProveedorFormComponent } from './components/proveedor-form/proveedor-form.component';
import { FichaMedicaFormComponent } from './components/ficha-medica-form/ficha-medica-form.component';
import { AuthTestComponent } from './components/auth-test/auth-test.component';
import { DomainTestComponent } from './components/domain-test/domain-test.component';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { DomainClientService } from './services/domain-client.service';

// Route guard function to auto-redirect based on domain
export const domainRedirectGuard = () => {
  const domainClientService = inject(DomainClientService);
  const router = inject(Router);
  
  const detectedClient = domainClientService.getClientFromDomain();
  
  if (detectedClient) {
    console.log(`🔄 Domain guard redirecting to: /ficha-medica/${detectedClient}`);
    router.navigate(['/ficha-medica', detectedClient]);
    return false;
  }
  
  return true;
};

export const routes: Routes = [
  { path: '', redirectTo: '/ficha-medica', pathMatch: 'full' },
  { 
    path: 'proveedor', 
    redirectTo: '/ficha-medica',
    pathMatch: 'full'
  },
  {
    path: 'solicitud/:id',
    component: ProveedorFormComponent
  },
  {
    path: 'ficha-medica',
    component: FichaMedicaFormComponent,
    canActivate: [domainRedirectGuard]
  },
  {
    path: 'ficha-medica/:clientId',
    component: FichaMedicaFormComponent
  },
  {
    path: 'auth-test',
    component: AuthTestComponent
  },
  {
    path: 'domain-test',
    component: DomainTestComponent
  },
  { path: '**', redirectTo: '/ficha-medica' }
]; 