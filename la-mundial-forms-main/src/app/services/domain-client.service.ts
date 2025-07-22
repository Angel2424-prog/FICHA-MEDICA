import { Injectable } from '@angular/core';

/**
 * Service to automatically detect client configuration based on domain
 * This allows the same Angular app to work differently on different nginx sites
 */
@Injectable({
  providedIn: 'root'
})
export class DomainClientService {
  
  // Domain to client mapping configuration
  private domainClientMap: { [domain: string]: string } = {
    // Example configurations - update these with your actual domains
    'http://fichamedica.logistika.com.ve/': 'pcvg',
    'logistika.com': 'pcvg',
    'http://fichamedicapdvsa.lamundialdeseguros.com/': 'ppdvsa',
    'ficha-medica.lamundial.com': 'ppdvsa',
    
    // Add more domain mappings as needed
    // 'your-pcvg-domain.com': 'pcvg',
    // 'your-ppdvsa-domain.com': 'ppdvsa'
  };

  // Subdomain to client mapping (alternative approach)
  private subdomainClientMap: { [subdomain: string]: string } = {
    'pcvg': 'pcvg',
    'logistika': 'pcvg', 
    'ppdvsa': 'ppdvsa',
    'ficha-medica': 'ppdvsa'
  };

  constructor() { }

  /**
   * Auto-detects the client ID based on the current domain
   * @returns The detected client ID or null if no mapping found
   */
  getClientFromDomain(): string | null {
    const hostname = window.location.hostname;
    const protocol = window.location.protocol;
    const port = window.location.port;
    
    console.log('🌐 Domain Detection:', {
      hostname,
      protocol,
      port,
      fullUrl: window.location.href
    });

    // Method 1: Full domain matching
    const fullDomain = hostname;
    if (this.domainClientMap[fullDomain]) {
      console.log(`✅ Found client for domain ${fullDomain}: ${this.domainClientMap[fullDomain]}`);
      return this.domainClientMap[fullDomain];
    }

    // Method 2: Subdomain matching
    const subdomain = hostname.split('.')[0];
    if (this.subdomainClientMap[subdomain]) {
      console.log(`✅ Found client for subdomain ${subdomain}: ${this.subdomainClientMap[subdomain]}`);
      return this.subdomainClientMap[subdomain];
    }

    // Method 3: Pattern matching for common patterns
    if (hostname.includes('pcvg') || hostname.includes('logistika')) {
      console.log('✅ Found PCVG pattern in hostname');
      return 'pcvg';
    }
    
    if (hostname.includes('ppdvsa')) {
      console.log('✅ Found PPDVSA pattern in hostname');
      return 'ppdvsa';
    }

    console.log('⚠️ No client mapping found for domain:', hostname);
    return null;
  }

  /**
   * Gets the appropriate default route based on detected client
   * @returns The route path to redirect to
   */
  getDefaultRouteForClient(): string {
    const clientId = this.getClientFromDomain();
    
    if (clientId) {
      return `/ficha-medica/${clientId}`;
    }
    
    // Fallback to generic form
    return '/ficha-medica';
  }

  /**
   * Checks if the current URL has the correct client configuration
   * and redirects if necessary
   */
  validateAndRedirectIfNeeded(): boolean {
    const detectedClient = this.getClientFromDomain();
    const currentPath = window.location.pathname;
    
    // If we detected a specific client but we're on a generic route
    if (detectedClient && currentPath === '/ficha-medica') {
      console.log(`🔄 Redirecting to client-specific route: /ficha-medica/${detectedClient}`);
      return true; // Caller should perform the redirect
    }
    
    return false; // No redirect needed
  }

  /**
   * Updates the domain mapping configuration
   * Use this to add new domains dynamically
   */
  addDomainMapping(domain: string, clientId: string): void {
    this.domainClientMap[domain] = clientId;
    console.log(`Added domain mapping: ${domain} → ${clientId}`);
  }

  /**
   * Gets all current domain mappings (for debugging)
   */
  getDomainMappings(): { [domain: string]: string } {
    return { ...this.domainClientMap };
  }

  /**
   * Gets all current subdomain mappings (for debugging)
   */
  getSubdomainMappings(): { [subdomain: string]: string } {
    return { ...this.subdomainClientMap };
  }
} 