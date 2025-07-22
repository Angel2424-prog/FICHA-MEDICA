import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Environment } from '../models/environment.model';
import { Ticket, TicketResponse } from '../models/ticket.model';
import { Incident, IncidentResponse } from '../models/incident.model';
import { FichaMedica, FICHA_MEDICA_TO_ITOP_MAP } from '../models/ficha-medica.model';

/**
 * Client-specific iTop API Configuration
 * 
 * This service supports different iTop API configurations based on:
 * 1. Client ID (from URL parameter): e.g., /ficha-medica/ppdvsa or /ficha-medica/pcvg
 * 2. Environment (development or production)
 * 
 * AUTHENTICATION:
 * - All API requests use token-based authentication via the auth_token URL parameter
 * - Each client has its own token in both development and production environments
 * 
 * IMPORTANT FOR DEPLOYMENT:
 * - Development environment is used when environment.production = false
 * - Production environment is used when environment.production = true
 * - Production tokens are placeholders that should be replaced during deployment
 * 
 * HOW TO UPDATE CONFIGURATIONS:
 * 1. For development testing, modify the development configurations in this file
 * 2. For production, update the production configurations during the build process
 *    or use the updateClientConfig method at runtime
 * 
 * EXAMPLE USAGE:
 * - Development URL: http://localhost:4200/ficha-medica/ppdvsa
 *   Uses: PPDVSA development token and configuration
 * 
 * - Production URL: https://example.com/ficha-medica/pcvg
 *   Uses: PCVG production token and configuration
 */

// Define a common interface for iTop API responses
interface ITopResponse {
  code: number;
  message: string;
  [key: string]: any;
}

// Form type enum to identify which form configuration to use
export enum FormType {
  PROVEEDOR = 'proveedor',
  FICHA_MEDICA = 'fichaMedica'
}

// Define interface for client-specific configuration
interface ClientConfig {
  name: string;
  org_id: number;
  caller_id: number;
  service_id: number;
  servicesubcategory_id: number;
  template_id: number;
  authToken: string;
}

@Injectable({
  providedIn: 'root'
})
export class ItopService {
  // Track the current client ID for configuration switching
  private currentClientId: string | null = null;
  
  // Flag to indicate if we've checked the environment
  private hasCheckedEnvironment = false;

  constructor(
    private http: HttpClient
  ) { 
    console.log('ItopService initialized with enforced token authentication');
    this.enforceTokenAuthOnly();
  }

  /**
   * CRITICAL SECURITY METHOD
   * This method enforces token-only authentication by:
   * 1. Forcing useTokenAuth to true
   * 2. Checking for proper token configuration
   */
  private enforceTokenAuthOnly(): void {
    if (this.hasCheckedEnvironment) return;
    
    console.log('🔒 ENFORCING TOKEN-ONLY AUTHENTICATION');
    
    // Verify that token authentication is enabled
    if (!environment.itopApi.useTokenAuth) {
      console.error('⚠️ TOKEN AUTHENTICATION DISABLED! Setting useTokenAuth = true to enforce token auth');
      // Force enable token authentication
      (environment.itopApi as any).useTokenAuth = true;
    }
    
    // Remove any configured password
    if (environment.itopApi.auth.password) {
      console.error('⚠️ PASSWORD FOUND IN ENVIRONMENT! Removing it to enforce token auth');
      (environment.itopApi.auth as any).password = undefined;
    }
    
    // Verify auth token exists in environment
    if (!environment.itopApi.auth.token) {
      console.error('⚠️ NO AUTH TOKEN FOUND! iTop API authentication may fail');
    }
    
    // Log the authentication mode
    console.log('Using token authentication mode:', environment.itopApi.useTokenAuth ? 'YES' : 'NO');
    this.hasCheckedEnvironment = true;
  }

  /**
   * EXTREME SECURITY MEASURE
   * Validates that a URL does not contain auth_user or auth_pwd
   * @param url The URL to validate
   * @throws Error if the URL contains auth_user or auth_pwd
   * @returns The validated URL
   */
  private validateNoUserPasswordAuth(url: string): string {
    try {
      const urlObj = new URL(url);
      
      // Check for auth_user or auth_pwd parameters
      if (urlObj.searchParams.has('auth_user') || urlObj.searchParams.has('auth_pwd')) {
        // This is an extreme case - we're going to completely block the request
        const errorMsg = 'SECURITY VIOLATION: URL contains auth_user or auth_pwd parameters.';
        console.error('🚫 ' + errorMsg);
        console.error('Blocking request to:', url);
        console.error('This indicates a serious security issue that must be addressed.');
        
        // Remove the problematic parameters for logging
        if (urlObj.searchParams.has('auth_user')) {
          urlObj.searchParams.delete('auth_user');
        }
        if (urlObj.searchParams.has('auth_pwd')) {
          urlObj.searchParams.delete('auth_pwd');
        }
        
        // Suggest the correct URL
        console.log('Use this URL format instead:', urlObj.toString());
        
        // Force an error to be caught and logged
        throw new Error(errorMsg);
      }
      
      // URL is clean
      return url;
    } catch (error) {
      if (error instanceof Error && error.message.includes('SECURITY VIOLATION')) {
        throw error; // Re-throw security violations
      }
      // Just return the original URL for other parsing errors
      console.error('Error validating URL:', error);
      return url;
    }
  }

  /**
   * Deep-cleans all URLs in the application of auth_user and auth_pwd
   * @param url The URL to clean
   * @returns A cleaned URL with any auth_user/auth_pwd parameters removed
   */
  private cleanAuthFromUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      
      // Check for and remove auth_user/auth_pwd parameters
      if (urlObj.searchParams.has('auth_user')) {
        console.error('⚠️ Found auth_user parameter in URL - REMOVING IT');
        urlObj.searchParams.delete('auth_user');
      }
      
      if (urlObj.searchParams.has('auth_pwd')) {
        console.error('⚠️ Found auth_pwd parameter in URL - REMOVING IT');
        urlObj.searchParams.delete('auth_pwd');
      }
      
      return urlObj.toString();
    } catch (error) {
      console.error('Error cleaning URL:', error);
      return url; // Return original URL if parsing fails
    }
  }

  /**
   * Creates a ticket with the required field names matching the iTop template
   * for the Proveedor form
   */
  createTicket(ticket: Ticket, formType: FormType = FormType.PROVEEDOR): Observable<TicketResponse> {
    // Get the form configuration, potentially overridden by client-specific config
    let formConfig = this.getFormConfig(formType);
    
    if (!formConfig) {
      console.error(`No configuration found for form type: ${formType}`);
      throw new Error(`Invalid form type: ${formType}`);
    }
    
    // Check if the form is disabled
    if (formConfig.disabled) {
      console.error(`Form type ${formType} is disabled`);
      throw new Error(`Form type ${formType} is disabled and cannot be used`);
    }
    
    // Prepare standard ticket fields
    let standardFields: any = {
      // Fixed fields from configuration - Don't set org_id here
      service_id: formConfig.service_id,
      servicesubcategory_id: formConfig.servicesubcategory_id,
    };
    
    // Set org_id from ticket if provided, otherwise use the default from config
    if (ticket.org_id) {
      standardFields.org_id = ticket.org_id;
      console.log('Using custom org_id from ticket:', ticket.org_id);
    } else {
      standardFields.org_id = formConfig.org_id;
      console.log('Using default org_id from config:', formConfig.org_id);
    }
    
    // Set caller_id from ticket if provided, otherwise use the default from config
    if (ticket.caller_id) {
      standardFields.caller_id = ticket.caller_id;
      console.log('Using custom caller_id from ticket:', ticket.caller_id);
    } else {
      standardFields.caller_id = formConfig.caller_id;
      console.log('Using default caller_id from config:', formConfig.caller_id);
    }
    
    // Prepare template values object
    let templateValues: any = {};
    
    if (formType === FormType.FICHA_MEDICA) {
      const fichaMedica = ticket as FichaMedica;
      
      // Use the title and description directly - they should already be properly set
      console.log('Using title and description directly from fichaMedica object');
      console.log('Title:', fichaMedica.title);
      console.log('Description:', fichaMedica.description);
      
      standardFields.title = fichaMedica.title;
      standardFields.description = fichaMedica.description;
      
      // Template specific fields for service_details.values - Updated to match exact required field names
      templateValues = {
        // Exact field names as requested
        nomFilial: this.adaptFilialValueForClient(fichaMedica.filial || ''),
        nomTitular: fichaMedica.nombreTitular || '',
        cedulaTitular: fichaMedica.cedulaTitular || '',
        emailGerente: fichaMedica.emailGerente || '',
        telefonoPaciente: fichaMedica.telefonoPaciente || '',
        condicion: this.toUpperCase(fichaMedica.condicionTrabajador),
        pacienteTitular: this.toUpperCase(fichaMedica.pacienteTitular), // Always uppercase for all clients
        nomPaciente: fichaMedica.nombrePaciente || '',
        cedulaPaciente: fichaMedica.cedulaPaciente || '',
        parentesco: fichaMedica.parentescoPaciente || '', // Changed from parentescoPaciente to parentesco
        fechaNacPaciente: this.formatDateToDDMMYYYY(fichaMedica.fechaNacimiento) || '', // Format date as DD-MM-YYYY
        diagnostico: fichaMedica.diagnostico || '',
        estado: fichaMedica.estado || '',
        direccion: fichaMedica.direccion || '',
        tipoSolicitud: fichaMedica.tipoSolicitud || '', // No default value
        solicitud: fichaMedica.solicitud || '',
        // Solicitante field removed
        // Keep siniestro field (optional)
        siniestro: fichaMedica.siniestro || ''
      };
      
      // Log specifically required fields for debugging
      console.log('FichaMedica templateValues with correct field names:', {
        nomFilial: templateValues.nomFilial,
        nomTitular: templateValues.nomTitular,
        cedulaTitular: templateValues.cedulaTitular,
        emailGerente: templateValues.emailGerente,
        telefonoPaciente: templateValues.telefonoPaciente,
        condicion: templateValues.condicion,
        pacienteTitular: templateValues.pacienteTitular,
        nomPaciente: templateValues.nomPaciente,
        cedulaPaciente: templateValues.cedulaPaciente,
        parentesco: templateValues.parentesco,
        fechaNacPaciente: templateValues.fechaNacPaciente,
        diagnostico: templateValues.diagnostico,
        estado: templateValues.estado,
        direccion: templateValues.direccion,
        tipoSolicitud: templateValues.tipoSolicitud,
        solicitud: templateValues.solicitud,
        siniestro: templateValues.siniestro
      });
    } else {
      // Default to Proveedor form
      // Standard ticket fields
      standardFields.title = ticket.title || `Solicitud: ${ticket.tipoSolicitud || 'Nueva'}`;
      standardFields.description = ticket.description || `Solicitud enviada para ${ticket.nomPaciente || 'paciente'}`;
      
      // Template specific fields for service_details.values
      templateValues = {
        emailClinica: ticket.emailClinica || '',
        cedulaTitular: ticket.cedulaTitular || '',
        cedulaPaciente: ticket.cedulaPaciente || '',
        siniestro: ticket.siniestro || '',
        nomPaciente: ticket.nomPaciente || '',
        clinica: ticket.clinica || '',
        tipoSolicitud: ticket.tipoSolicitud || '',
        solicitud: ticket.solicitud || ''
      };
    }

    // Add service_details with template_id and values
    standardFields.service_details = {
      template_id: formConfig.template_id,
      values: templateValues
    };

    const data = {
      operation: 'core/create',
      comment: `Created via La Mundial Forms - ${formConfig.name}`,
      class: 'UserRequest',
      output_fields: 'id, friendlyname',
      fields: standardFields
    };

    console.log(`Creating ${formConfig.name} ticket with fields:`, standardFields);
    // Log the final API request payload with all template values
    console.log(`Final ${formConfig.name} service_details.values:`, standardFields.service_details.values);
    
    return this.sendRequest<TicketResponse>(data, formType);
  }

  /**
   * Adapts the filial value based on client-specific requirements
   * @param filialValue Original filial value from the form
   * @returns Adapted filial value for the API request
   */
  private adaptFilialValueForClient(filialValue: string): string {
    // Client-specific adaptations
    switch (this.currentClientId) {
      case 'pcvg':
        // For PCVG client, filial field is not used in the form
        // Return empty string as the field is not relevant for this client
        console.log(`PCVG client: Filial field not used, sending empty value`);
        return '';
        
      // Add more cases for other clients if needed
      
      default:
        // For other clients, return the original value or empty string if not provided
        return filialValue || '';
    }
  }

  /**
   * Get the appropriate form configuration based on form type and current client ID
   */
  private getFormConfig(formType: FormType): any {
    // For FICHA_MEDICA, always try to use client configs first
    if (formType === FormType.FICHA_MEDICA) {
      // If client ID is specified, use that client's config
      if (this.currentClientId && 
          environment.clientConfigs && 
          environment.clientConfigs[this.currentClientId]) {
        console.log(`Using ${this.currentClientId} client config for FICHA_MEDICA`);
        return environment.clientConfigs[this.currentClientId];
      }
      
      // If no client ID is specified but clientConfigs exist, use the first available
      if (environment.clientConfigs) {
        const clientIds = Object.keys(environment.clientConfigs);
        if (clientIds.length > 0) {
          console.log(`No specific client ID provided for FICHA_MEDICA, using ${clientIds[0]} as default`);
          return environment.clientConfigs[clientIds[0]];
        }
      }
      
      // If no client configs are available, fall back to PROVEEDOR config
      if (environment.formConfigs && environment.formConfigs[FormType.PROVEEDOR]) {
        console.warn(`No client configs available for FICHA_MEDICA, falling back to PROVEEDOR configuration`);
        return environment.formConfigs[FormType.PROVEEDOR];
      }
      
      // If we get here with no valid config, log detailed error and throw
      console.error(`No configuration found for FICHA_MEDICA form type`);
      console.error('Available configurations:', {
        formConfigs: environment.formConfigs ? Object.keys(environment.formConfigs) : 'none',
        clientConfigs: environment.clientConfigs ? Object.keys(environment.clientConfigs) : 'none'
      });
      throw new Error(`Invalid form type: ${formType}`);
    }
    
    // For other form types, use standard logic
    // First check if client ID is provided and exists in environment client configs
    if (this.currentClientId && 
        environment.clientConfigs && 
        environment.clientConfigs[this.currentClientId]) {
      console.log(`Using environment clientConfig for: ${this.currentClientId}`);
      return environment.clientConfigs[this.currentClientId];
    }
    
    // Otherwise use the default configuration from environment
    console.log(`Using default configuration for ${formType}`);
    return environment.formConfigs[formType];
  }

  /**
   * Creates a Ficha Médica ticket
   * @param fichaMedica The ficha médica data
   * @param clientId Optional client ID to customize the request
   */
  createFichaMedica(fichaMedica: FichaMedica, clientId?: string | null): Observable<TicketResponse> {
    // Store the clientId for use in getFormConfig and sendRequest methods
    this.currentClientId = clientId || null;
    
    // If clientId is provided, we can customize the request based on client
    if (clientId) {
      console.log(`Creating Ficha Médica for client: ${clientId}`);
      
      // Log the original title and description
      console.log('Original title:', fichaMedica.title);
      console.log('Original description:', fichaMedica.description);
      
      // Add client-specific information while preserving the original title and description content
      if (fichaMedica.title) {
        fichaMedica.title = `[${clientId}] ${fichaMedica.title}`;
      }
      
      if (fichaMedica.description) {
        fichaMedica.description = `Solicitud para cliente ${clientId}: ${fichaMedica.description}`;
      }
      
      // Log the modified title and description
      console.log('Modified title:', fichaMedica.title);
      console.log('Modified description:', fichaMedica.description);
      
      // Client-specific field handling
      if (clientId === 'pcvg') {
        // For PCVG client, filial field is not used in the form
        console.log(`PCVG client: Filial field not included in form, will send empty value to API`);
        
        // No filial field transformations needed for PCVG since it's not used
      }
      
      // Log which client configuration we're using
      if (environment.clientConfigs && environment.clientConfigs[clientId]) {
        console.log(`Using configuration for ${environment.clientConfigs[clientId]['name']}`);
      } else {
        console.warn(`No specific configuration found for client: ${clientId}, using default`);
      }
    }
    
    return this.createTicket(fichaMedica, FormType.FICHA_MEDICA);
  }

  createIncident(incident: Incident): Observable<IncidentResponse> {
    // Get the default form configuration
    const formConfig = environment.formConfigs[FormType.PROVEEDOR];
    
    // Prepare standard fields
    const standardFields: any = {
      org_id: formConfig.org_id,
      caller_id: formConfig.caller_id,
      service_id: formConfig.service_id,
      servicesubcategory_id: formConfig.servicesubcategory_id
    };
    
    // Add incident specific fields
    for (const key in incident) {
      if (incident.hasOwnProperty(key)) {
        standardFields[key] = (incident as any)[key];
      }
    }

    const data = {
      operation: 'core/create',
      comment: 'Created via La Mundial Forms',
      class: 'Incident',
      output_fields: 'id, friendlyname',
      fields: standardFields
    };

    return this.sendRequest<IncidentResponse>(data);
  }

  getServices(formType: FormType = FormType.PROVEEDOR): Observable<any> {
    const data = {
      operation: 'core/get',
      class: 'Service',
      key: 'SELECT Service',
      output_fields: 'id, name'
    };

    return this.sendRequest<any>(data, formType);
  }

  getServiceSubcategories(serviceId: string, formType: FormType = FormType.PROVEEDOR): Observable<any> {
    const data = {
      operation: 'core/get',
      class: 'ServiceSubcategory',
      key: `SELECT ServiceSubcategory WHERE service_id = ${serviceId}`,
      output_fields: 'id, name'
    };

    return this.sendRequest<any>(data, formType);
  }

  // Get available operations from iTop API (for debugging purposes)
  listOperations(formType: FormType = FormType.PROVEEDOR): Observable<any> {
    const data = {
      operation: 'list_operations'
    };

    return this.sendRequest<any>(data, formType);
  }

  private sendRequest<T>(data: any, formType: FormType = FormType.PROVEEDOR): Observable<T> {
    // Re-enforce token authentication every time
    this.enforceTokenAuthOnly();
    
    // Get form configuration, potentially overridden by client-specific config
    const formConfig = this.getFormConfig(formType);
    
    if (!formConfig) {
      console.error(`No configuration found for form type: ${formType}`);
      throw new Error(`Invalid form type: ${formType}`);
    }
    
    // Convert the entire data object to a JSON string and encode it for the URL
    const jsonDataParam = encodeURIComponent(JSON.stringify(data));
    
    // Base URL - include version in URL
    let baseUrl = `${environment.itopApi.baseUrl}?version=${environment.itopApi.version}`;
    
    // IMPORTANT: We ONLY use token authentication. No user/password authentication is ever used.
    const authToken = formConfig.authToken || environment.itopApi.auth.token || '';
    baseUrl = `${baseUrl}&auth_token=${encodeURIComponent(authToken)}`;
    console.log(`Using ONLY token auth for ${formConfig.name} with token: ${authToken.substring(0, 10)}...`);
    
    // Add json_data to the URL
    let fullUrl = `${baseUrl}&json_data=${jsonDataParam}`;
    
    // CRITICAL: Clean URL to ensure no auth_user/auth_pwd parameters
    fullUrl = this.cleanAuthFromUrl(fullUrl);
    
    // EXTREME SECURITY: Validate the URL does not contain any auth_user/auth_pwd
    try {
      fullUrl = this.validateNoUserPasswordAuth(fullUrl);
    } catch (error) {
      console.error('REQUEST BLOCKED DUE TO SECURITY VIOLATION:', error);
      return new Observable(observer => {
        observer.error(error);
      });
    }
    
    // Log the request details for debugging
    console.log(`iTop API Request for ${formConfig.name}:`);
    console.log('FULL URL (verified no auth_user/auth_pwd params):', fullUrl);
    
    // Create an empty headers object - the interceptor will add the necessary headers
    // IMPORTANT: We do NOT add any Authorization headers here. Auth is done via URL token parameter.
    const headers = new HttpHeaders();
    
    // Send with empty body, exactly like Postman does
    return this.http.post<T>(fullUrl, null, { headers })
      .pipe(
        tap(
          response => {
            console.log('iTop API Response:', response);
            // Check for API errors
            const itopResponse = response as unknown as ITopResponse;
            if (itopResponse && typeof itopResponse === 'object' && 'code' in itopResponse && itopResponse.code !== 0) {
              console.error('iTop API Error:', itopResponse.message);
            }
          },
          error => {
            console.error('iTop API Request failed:', error);
            
            // Provide more detailed error information
            if (error.error && typeof error.error === 'object') {
              console.error('Error details:', error.error);
            }
            
            // Check for common authentication issues
            if (error.status === 401 || error.status === 403) {
              console.error('Authentication error - check credentials or token');
            }
          }
        ),
        catchError(error => {
          // Log the original error for debugging
          console.error('HTTP Error intercepted in service:', error);
          
          // Create a sanitized error that doesn't expose sensitive information
          const sanitizedError = this.createSanitizedError(error);
          
          // Return the sanitized error
          return throwError(() => sanitizedError);
        })
      );
  }

  /**
   * Creates a sanitized error object that doesn't expose sensitive information
   * @param originalError The original HTTP error
   * @returns A sanitized error safe for user display
   */
  private createSanitizedError(originalError: any): any {
    // Preserve status and basic structure for component error handling
    const sanitizedError = {
      status: originalError.status || 0,
      statusText: originalError.statusText || 'Unknown Error',
      message: this.getSafeErrorMessage(originalError),
      error: {
        message: this.getSafeErrorMessage(originalError)
      },
      // Preserve any other non-sensitive properties that components might need
      name: 'HttpErrorResponse'
    };
    
    return sanitizedError;
  }

  /**
   * Sanitizes error messages to provide user-friendly messages
   * without exposing sensitive information like tokens or URLs
   */
  private getSafeErrorMessage(error: any): string {
    // Default friendly message
    const defaultMessage = 'Error de conexión con el servidor. Por favor, inténtelo nuevamente.';
    
    // If no error object, return default
    if (!error) {
      return defaultMessage;
    }

    // Check for common HTTP status codes first
    if (error.status) {
      switch (error.status) {
        case 0:
        case 504:
        case 502:
        case 503:
          return 'Error de conexión con el servidor. Por favor, verifique su conexión a internet e inténtelo nuevamente.';
        case 400:
          return 'Los datos enviados no son válidos. Por favor, revise la información ingresada.';
        case 401:
        case 403:
          return 'Error de autenticación. Por favor, recargue la página e inténtelo nuevamente.';
        case 404:
          return 'Servicio no encontrado. Por favor, contacte al administrador del sistema.';
        case 500:
          return 'Error interno del servidor. Por favor, inténtelo más tarde o contacte al soporte técnico.';
        case 413:
          return 'Los archivos adjuntos son demasiado grandes. Por favor, reduzca el tamaño de los archivos.';
        default:
          return defaultMessage;
      }
    }

    // Always check if any error message contains sensitive information
    if (error.message && typeof error.message === 'string') {
      if (this.containsSensitiveInfo(error.message)) {
        // Log for debugging but don't expose to user
        console.error('Filtered sensitive error message in service:', error.message);
        return defaultMessage;
      }
    }

    // Check nested error messages
    if (error.error && error.error.message && typeof error.error.message === 'string') {
      if (this.containsSensitiveInfo(error.error.message)) {
        // Log for debugging but don't expose to user
        console.error('Filtered sensitive nested error message in service:', error.error.message);
        return defaultMessage;
      }
    }

    return defaultMessage;
  }

  /**
   * Checks if a message contains potentially sensitive information
   */
  private containsSensitiveInfo(message: string): boolean {
    if (!message || typeof message !== 'string') {
      return false;
    }
    
    const lowerMessage = message.toLowerCase();
    const sensitivePatterns = [
      // Authentication tokens and credentials
      'token',
      'auth_token',
      'auth_user',
      'auth_pwd',
      'password',
      'secret',
      'authorization',
      'bearer',
      'basic ',
      // URLs and API endpoints  
      'http://',
      'https://',
      'webservices/',
      'rest.php',
      '.com/',
      '.net/',
      '.org/',
      // URL parameters that might contain sensitive data
      '?version=',
      '&auth_token=',
      '&json_data=',
      'lamundialdeseguros.com',
      // Error message patterns that expose internal details
      'http failure response for',
      'unknown error',
      'failed to fetch'
    ];
    
    return sensitivePatterns.some(pattern => lowerMessage.includes(pattern));
  }

  // Alternate method that attempts token auth methods for debugging
  debugRequest(data: any, formType: FormType = FormType.PROVEEDOR): Observable<any> {
    console.log(`Debug mode: Attempting request with token for ${formType}`);
    return this.sendRequestDebug(data, formType);
  }

  private sendRequestDebug<T>(data: any, formType: FormType = FormType.PROVEEDOR): Observable<T> {
    console.log(`Debug mode: Attempting request with token for ${formType}`);
    return this.sendRequest(data, formType);
  }

  /**
   * Uploads an attachment to an existing ticket
   * @param file The file to upload
   * @param ticketId The ID of the ticket to attach the file to
   * @param ticketClass The class of the ticket (usually 'UserRequest')
   * @param orgId The organization ID of the ticket
   */
  uploadAttachment(file: File, ticketId: number, ticketClass: string = 'UserRequest', orgId?: number): Observable<any> {
    // Re-enforce token authentication
    this.enforceTokenAuthOnly();
    
    return new Observable<any>(observer => {
      // Read the file as base64
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = () => {
        // Extract the base64 data (remove the data:mimetype;base64, prefix)
        let base64content = reader.result as string;
        base64content = base64content.split(',')[1]; // Remove the prefix
        
        // Format date for iTop
        const now = new Date();
        const formattedDate = now.toISOString().replace('T', ' ').substring(0, 19);
        
        // Get the appropriate configuration based on current client
        const formConfig = this.getFormConfig(FormType.FICHA_MEDICA);
        
        // Use provided orgId or get it from the formConfig
        const organizationId = orgId || formConfig.org_id;
        
        // Create attachment data exactly like in Postman example
        const attachmentData = {
          operation: 'core/create',
          comment: 'Uploading an attachment',
          class: 'Attachment',
          fields: {
            item_class: ticketClass,
            item_id: ticketId,
            item_org_id: organizationId,
            contents: {
              data: base64content,
              filename: file.name,
              mimetype: file.type
            }
          }
        };
        
        console.log('Preparing to upload attachment:', file.name);
        
        // Base URL without attachment data
        let baseUrl = `${environment.itopApi.baseUrl}?version=${environment.itopApi.version}`;
        
        // IMPORTANT: We ONLY use token authentication. No user/password authentication is ever used.
        const authToken = formConfig.authToken || environment.itopApi.auth.token || '';
        baseUrl = `${baseUrl}&auth_token=${encodeURIComponent(authToken)}`;
        console.log(`Using ONLY token auth for attachment upload with token: ${authToken.substring(0, 10)}...`);
        
        // CRITICAL: Clean URL to ensure no auth_user/auth_pwd parameters
        baseUrl = this.cleanAuthFromUrl(baseUrl);
        
        // EXTREME SECURITY: Validate the URL does not contain any auth_user/auth_pwd
        try {
          baseUrl = this.validateNoUserPasswordAuth(baseUrl);
        } catch (error) {
          console.error('ATTACHMENT REQUEST BLOCKED DUE TO SECURITY VIOLATION:', error);
          observer.error(error);
          return;
        }
        
        // Create the json_data parameter exactly like in Postman example
        const jsonDataStr = JSON.stringify(attachmentData);
        const formData = `json_data=${encodeURIComponent(jsonDataStr)}`;
        
        // NEW DEBUGGING CODE: Check attachment URL parameters
        console.log('🔍 ATTACHMENT INVESTIGATION: Checking URL parameters:');
        try {
          const urlObj = new URL(baseUrl);
          const params = urlObj.searchParams;
          console.log('All attachment URL parameters:');
          params.forEach((value, key) => {
            console.log(`${key}: ${key === 'auth_token' ? value.substring(0, 10) + '...' : value}`);
            // Alert if auth_user or auth_pwd are present
            if (key === 'auth_user' || key === 'auth_pwd') {
              console.error(`⚠️ ALERT: Found unexpected ${key} parameter in attachment URL!`);
            }
          });
        } catch (error) {
          console.error('Error parsing attachment URL:', error);
        }
        
        console.log('FULL URL (verify no auth_user/auth_pwd params):', baseUrl);
        console.log('Using form data:', formData);
        
        // Create headers for application/x-www-form-urlencoded - let the interceptor handle this
        const headers = new HttpHeaders();
        
        // Send the request with form data as body, exactly like in Postman example
        this.http.post(baseUrl, formData, { headers }).subscribe({
          next: (response) => {
            console.log('Attachment uploaded successfully:', response);
            observer.next(response);
            observer.complete();
          },
          error: (error) => {
            console.error('Error uploading attachment:', error);
            observer.error(error);
          }
        });
      };
      
      reader.onerror = (error) => {
        console.error('Error reading file:', error);
        observer.error(error);
      };
    });
  }

  /**
   * Updates the configuration for a specific client and environment
   * Use this to update client configurations at runtime if needed
   */
  updateClientConfig(clientId: string, config: Partial<ClientConfig>): void {
    console.warn('updateClientConfig is deprecated - environment variables should be configured through build process');
    console.log(`Unable to update configuration for ${clientId} at runtime - environment is readonly`);
  }

  /**
   * Gets the current configuration for a specific client and environment
   * This can be used in an admin UI to display/edit configurations
   */
  getClientConfig(clientId: string): ClientConfig | null {
    // Check if client config exists in environment
    if (environment.clientConfigs && environment.clientConfigs[clientId]) {
      return environment.clientConfigs[clientId];
    }
    
    return null;
  }

  /**
   * Gets all available client configurations
   * This can be used in an admin UI to display all configurations
   */
  getAllClientConfigs(): { [clientId: string]: any } {
    const result: { [clientId: string]: any } = {};
    
    // Add clients from environment
    if (environment.clientConfigs) {
      Object.keys(environment.clientConfigs).forEach(clientId => {
        result[clientId] = {
          source: 'environment',
          config: environment.clientConfigs![clientId]
        };
      });
    }
    
    return result;
  }

  /**
   * Ensures a string is converted to uppercase, handling null/undefined values
   * @param value The string value to convert
   * @returns An uppercase string or empty string if value is null/undefined
   */
  private toUpperCase(value: string | undefined | null): string {
    return value ? value.toUpperCase() : '';
  }

  /**
   * Formats a date to DD-MM-YYYY string
   * @param dateValue The date to format (can be Date object or ISO string)
   * @returns Formatted date string in DD-MM-YYYY format
   */
  private formatDateToDDMMYYYY(dateValue: Date | string | undefined): string {
    if (!dateValue) return '';
    
    const date = typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
    
    // Check if date is valid
    if (isNaN(date.getTime())) return '';
    
    // Format to DD-MM-YYYY
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    
    return `${day}-${month}-${year}`;
  }

  /**
   * DIAGNOSTIC ONLY - DO NOT USE IN PRODUCTION
   * This method will test our auth parameter cleaning logic by
   * deliberately adding auth_user and auth_pwd to verify they get removed
   * @param formType The form type to test with
   */
  testAuthCleaning(formType: FormType = FormType.PROVEEDOR): Observable<any> {
    console.log('🚨 Running authentication cleaning test - this adds auth_user/auth_pwd to verify they get removed');
    
    // Get form configuration
    const formConfig = this.getFormConfig(formType);
    if (!formConfig) {
      console.error(`No configuration found for form type: ${formType}`);
      throw new Error(`Invalid form type: ${formType}`);
    }
    
    // Create a simple operation to list available operations
    const data = {
      operation: 'list_operations'
    };
    
    // Convert the data object to a JSON string and encode it for the URL
    const jsonDataParam = encodeURIComponent(JSON.stringify(data));
    
    // Base URL - include version in URL
    let baseUrl = `${environment.itopApi.baseUrl}?version=${environment.itopApi.version}`;
    
    // IMPORTANT: We ONLY use token authentication. No user/password authentication is ever used.
    const authToken = formConfig.authToken || environment.itopApi.auth.token || '';
    baseUrl = `${baseUrl}&auth_token=${encodeURIComponent(authToken)}`;
    console.log(`Using token auth for test: ${authToken.substring(0, 10)}...`);
    
    // DIAGNOSTIC - Deliberately add auth_user and auth_pwd to the URL
    // These should be detected and removed by our interceptor
    baseUrl = `${baseUrl}&auth_user=ppdvsa&auth_pwd=Hvn65%23D76`;
    console.log('⚠️ DELIBERATELY added auth_user/auth_pwd for testing - THESE SHOULD BE REMOVED');
    
    // Add json_data to the URL
    let fullUrl = `${baseUrl}&json_data=${jsonDataParam}`;
    
    // Clean URL using our service method
    fullUrl = this.cleanAuthFromUrl(fullUrl);
    console.log('After service URL cleaning:', fullUrl);
    
    // Create an empty headers object - the interceptor should handle everything else
    const headers = new HttpHeaders();
    
    // Send the test request
    return this.http.post<any>(fullUrl, null, { headers })
      .pipe(
        tap(
          response => {
            console.log('🔍 TEST AUTH RESPONSE:', response);
          },
          error => {
            console.error('❌ TEST AUTH ERROR:', error);
          }
        )
      );
  }

  /**
   * DIAGNOSTIC: Runs a series of tests to identify where auth_user/auth_pwd params come from
   * This is a troubleshooting method that should only be used for debugging
   */
  runAuthDiagnostics(): Observable<any> {
    console.log('🔍 RUNNING AUTHENTICATION DIAGNOSTICS');
    console.log('This will attempt to identify where auth_user/auth_pwd parameters are coming from');
    
    // Test 1: Check environment settings
    console.log('--- TEST 1: Environment Configuration ---');
    console.log('environment.itopApi.useTokenAuth =', environment.itopApi.useTokenAuth);
    console.log('environment.itopApi.auth =', {
      user: environment.itopApi.auth.user,
      password: environment.itopApi.auth.password ? '[PRESENT]' : '[NOT PRESENT]',
      token: environment.itopApi.auth.token ? '[PRESENT]' : '[NOT PRESENT]'
    });
    
    // Test 2: Create a direct URL without using any framework methods
    console.log('--- TEST 2: Direct URL Construction ---');
    const baseApiUrl = environment.itopApi.baseUrl;
    const directUrl = `${baseApiUrl}?version=${environment.itopApi.version}&auth_token=TEST_TOKEN`;
    console.log('Direct URL:', directUrl);
    
    try {
      const urlObj = new URL(directUrl);
      console.log('URL parameters:', Array.from(urlObj.searchParams.entries()));
      console.log('Has auth_user:', urlObj.searchParams.has('auth_user'));
      console.log('Has auth_pwd:', urlObj.searchParams.has('auth_pwd'));
    } catch (error) {
      console.error('Error parsing direct URL:', error);
    }
    
    // Test 3: Check the browser's default parameters
    console.log('--- TEST 3: Browser Default Parameters ---');
    console.log('Current URL:', window.location.href);
    
    try {
      const currentUrl = new URL(window.location.href);
      console.log('Current URL parameters:', Array.from(currentUrl.searchParams.entries()));
      console.log('Current URL has auth_user:', currentUrl.searchParams.has('auth_user'));
      console.log('Current URL has auth_pwd:', currentUrl.searchParams.has('auth_pwd'));
    } catch (error) {
      console.error('Error parsing current URL:', error);
    }
    
    // Test 4: Check for local browser storage settings
    console.log('--- TEST 4: Browser Storage ---');
    let hasAuthInLocalStorage = false;
    let hasAuthInSessionStorage = false;
    
    try {
      // Check localStorage
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          const value = localStorage.getItem(key);
          if (value && (value.includes('auth_user') || value.includes('auth_pwd'))) {
            console.log(`Found auth parameters in localStorage key: ${key}`);
            hasAuthInLocalStorage = true;
          }
        }
      }
      
      // Check sessionStorage
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key) {
          const value = sessionStorage.getItem(key);
          if (value && (value.includes('auth_user') || value.includes('auth_pwd'))) {
            console.log(`Found auth parameters in sessionStorage key: ${key}`);
            hasAuthInSessionStorage = true;
          }
        }
      }
      
      console.log('Auth params in localStorage:', hasAuthInLocalStorage);
      console.log('Auth params in sessionStorage:', hasAuthInSessionStorage);
    } catch (error) {
      console.error('Error checking browser storage:', error);
    }
    
    // Test 5: Make a raw XHR request to compare with Angular HttpClient
    console.log('--- TEST 5: Raw XHR vs Angular HttpClient ---');
    
    // This will hold the results of our tests
    const results = {
      environment: {
        useTokenAuth: environment.itopApi.useTokenAuth,
        hasPassword: !!environment.itopApi.auth.password,
        hasToken: !!environment.itopApi.auth.token
      },
      directUrl: {
        hasAuthUser: false,
        hasAuthPwd: false
      },
      browserUrl: {
        hasAuthUser: false,
        hasAuthPwd: false
      },
      storage: {
        hasAuthInLocalStorage,
        hasAuthInSessionStorage
      },
      xhr: {
        completed: false,
        url: '',
        hasAuthUser: false,
        hasAuthPwd: false
      },
      httpClient: {
        completed: false,
        url: '',
        hasAuthUser: false,
        hasAuthPwd: false
      }
    };
    
    // Return Observable that will complete when all tests are done
    return new Observable<any>(observer => {
      // Make a simple operation request
      const data = { operation: 'list_operations' };
      const jsonDataParam = encodeURIComponent(JSON.stringify(data));
      
      // Create an identical URL for both XHR and HttpClient
      const testUrl = `${baseApiUrl}?version=${environment.itopApi.version}&auth_token=TEST_TOKEN&json_data=${jsonDataParam}`;
      
      // 1. Make raw XHR request
      const xhr = new XMLHttpRequest();
      xhr.open('POST', testUrl, true);
      xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
      
      xhr.onreadystatechange = () => {
        if (xhr.readyState === 4) {
          console.log('XHR request complete');
          console.log('XHR status:', xhr.status);
          console.log('XHR URL:', xhr.responseURL);
          
          try {
            const responseUrl = new URL(xhr.responseURL);
            results.xhr.url = xhr.responseURL;
            results.xhr.hasAuthUser = responseUrl.searchParams.has('auth_user');
            results.xhr.hasAuthPwd = responseUrl.searchParams.has('auth_pwd');
            results.xhr.completed = true;
            
            console.log('XHR URL has auth_user:', results.xhr.hasAuthUser);
            console.log('XHR URL has auth_pwd:', results.xhr.hasAuthPwd);
          } catch (error) {
            console.error('Error parsing XHR URL:', error);
          }
          
          // Check if both tests are done
          if (results.xhr.completed && results.httpClient.completed) {
            observer.next(results);
            observer.complete();
          }
        }
      };
      
      xhr.send();
      
      // 2. Make HttpClient request
      this.http.post(testUrl, null, { 
        headers: new HttpHeaders({
          'Content-Type': 'application/x-www-form-urlencoded'
        }),
        observe: 'response'
      }).subscribe({
        next: (response) => {
          console.log('HttpClient request complete');
          console.log('HttpClient status:', response.status);
          console.log('HttpClient URL:', response.url);
          
          try {
            if (response.url) {
              const responseUrl = new URL(response.url);
              results.httpClient.url = response.url;
              results.httpClient.hasAuthUser = responseUrl.searchParams.has('auth_user');
              results.httpClient.hasAuthPwd = responseUrl.searchParams.has('auth_pwd');
              
              console.log('HttpClient URL has auth_user:', results.httpClient.hasAuthUser);
              console.log('HttpClient URL has auth_pwd:', results.httpClient.hasAuthPwd);
            } else {
              console.log('HttpClient response has no URL!');
            }
          } catch (error) {
            console.error('Error parsing HttpClient URL:', error);
          }
          
          results.httpClient.completed = true;
          
          // Check if both tests are done
          if (results.xhr.completed && results.httpClient.completed) {
            observer.next(results);
            observer.complete();
          }
        },
        error: (error) => {
          console.error('HttpClient request error:', error);
          results.httpClient.completed = true;
          
          // Check if both tests are done
          if (results.xhr.completed && results.httpClient.completed) {
            observer.next(results);
            observer.complete();
          }
        }
      });
    });
  }
} 