import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { DomainClientService } from '../../services/domain-client.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-domain-test',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule],
  template: `
    <div style="padding: 20px;">
      <mat-card>
        <mat-card-header>
          <mat-card-title>🌐 Domain Detection Test</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <h3>Current Environment</h3>
          <p><strong>Production:</strong> {{ isProduction }}</p>
          <p><strong>Current URL:</strong> {{ currentUrl }}</p>
          <p><strong>Hostname:</strong> {{ hostname }}</p>
          <p><strong>Protocol:</strong> {{ protocol }}</p>
          <p><strong>Port:</strong> {{ port }}</p>
          
          <h3>Domain Detection Results</h3>
          <p><strong>Detected Client:</strong> 
            <span [style.color]="detectedClient ? 'green' : 'red'">
              {{ detectedClient || 'None detected' }}
            </span>
          </p>
          <p><strong>Recommended Route:</strong> {{ recommendedRoute }}</p>
          
          <h3>Available Client Configurations</h3>
          <ul>
            <li *ngFor="let config of clientConfigs">
              <strong>{{ config.id }}:</strong> {{ config.name }}
            </li>
          </ul>
          
          <h3>Domain Mappings</h3>
          <div *ngFor="let mapping of domainMappings">
            <p><strong>{{ mapping.domain }}</strong> → {{ mapping.client }}</p>
          </div>
          
          <h3>Subdomain Mappings</h3>
          <div *ngFor="let mapping of subdomainMappings">
            <p><strong>{{ mapping.subdomain }}</strong> → {{ mapping.client }}</p>
          </div>
          
          <h3>Quick Actions</h3>
          <button mat-raised-button color="primary" (click)="goToDetectedClient()" [disabled]="!detectedClient">
            Go to Detected Client Form
          </button>
          <button mat-raised-button (click)="goToPCVG()">
            Go to PCVG Form
          </button>
          <button mat-raised-button (click)="goToPPDVSA()">
            Go to PPDVSA Form
          </button>
          <button mat-raised-button (click)="goToGeneric()">
            Go to Generic Form
          </button>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styleUrls: []
})
export class DomainTestComponent implements OnInit {
  currentUrl: string = '';
  hostname: string = '';
  protocol: string = '';
  port: string = '';
  detectedClient: string | null = null;
  recommendedRoute: string = '';
  isProduction: boolean = false;
  
  clientConfigs: Array<{id: string, name: string}> = [];
  domainMappings: Array<{domain: string, client: string}> = [];
  subdomainMappings: Array<{subdomain: string, client: string}> = [];

  constructor(
    private domainClientService: DomainClientService,
    private router: Router
  ) {}

  ngOnInit() {
    // Get current URL info
    this.currentUrl = window.location.href;
    this.hostname = window.location.hostname;
    this.protocol = window.location.protocol;
    this.port = window.location.port || 'default';
    this.isProduction = environment.production;
    
    // Get domain detection results
    this.detectedClient = this.domainClientService.getClientFromDomain();
    this.recommendedRoute = this.domainClientService.getDefaultRouteForClient();
    
    // Get available client configurations
    if (environment.clientConfigs) {
      this.clientConfigs = Object.keys(environment.clientConfigs).map(id => ({
        id,
        name: environment.clientConfigs![id].name
      }));
    }
    
    // Get domain mappings for display
    const domainMaps = this.domainClientService.getDomainMappings();
    this.domainMappings = Object.keys(domainMaps).map(domain => ({
      domain,
      client: domainMaps[domain]
    }));
    
    // Get subdomain mappings for display  
    const subdomainMaps = this.domainClientService.getSubdomainMappings();
    this.subdomainMappings = Object.keys(subdomainMaps).map(subdomain => ({
      subdomain,
      client: subdomainMaps[subdomain]
    }));
  }
  
  goToDetectedClient() {
    if (this.detectedClient) {
      this.router.navigate(['/ficha-medica', this.detectedClient]);
    }
  }
  
  goToPCVG() {
    this.router.navigate(['/ficha-medica', 'pcvg']);
  }
  
  goToPPDVSA() {
    this.router.navigate(['/ficha-medica', 'ppdvsa']);
  }
  
  goToGeneric() {
    this.router.navigate(['/ficha-medica']);
  }
} 