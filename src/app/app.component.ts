import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'La Mundial Forms';
  environmentType = environment.production ? 'PRODUCTION' : 'DEVELOPMENT';
  
  ngOnInit() {
    console.log('Current environment:', environment);
    
    // Log key parameters to verify configuration
    console.log('API URL:', environment.itopApi.baseUrl);
    console.log('Auth User:', environment.itopApi.auth.user);
    console.log('PPDVSA org_id:', environment.clientConfigs?.['ppdvsa']?.org_id);
    
    // Environment info is now only logged to console, not shown in alert
  }
} 