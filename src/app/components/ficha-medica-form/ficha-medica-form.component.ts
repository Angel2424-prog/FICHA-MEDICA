import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { ItopService } from '../../services/itop.service';
import { FichaMedica, FILIAL_OPTIONS, CONDICION_TRABAJADOR_OPTIONS, PARENTESCO_PACIENTE_OPTIONS, ESTADO_OPTIONS, TIPO_SOLICITUD_OPTIONS, PACIENTE_TITULAR_OPTIONS } from '../../models/ficha-medica.model';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { DomainClientService } from '../../services/domain-client.service';

// PCVG-specific tipoSolicitud options
export const PCVG_TIPO_SOLICITUD_OPTIONS = [
  'TRIAJE DE EMERGENCIAS',
  'HOSPITALIZACIÓN PARA TTO MÉDICO',
  'CIRUGÍA PRIORIZADA (CARTA AVAL)',
  'PRE PAGO DE CASA COMERCIAL Y OTROS',
  'AMD',
  'HOME CARE',
  'TRASLADO',
  'ATENCIÓN MÉDICA DE EMERGENCIA',
  'SOLICITUD DE APS - FUERA DE BAREMO',
  'SOLICITUD DE APS - SIN SALDO EN CITAMED',
  'APS priorizado (interconsulta- laboratorios- estudios)',
  'Reembolsos'
];

// PCVG-specific pacienteTitular options (uppercase)
export const PCVG_PACIENTE_TITULAR_OPTIONS = [
  'SI',
  'NO'
];

// PCVG-specific filial options for CVG client
export const PCVG_FILIAL_OPTIONS_CVG = [
  'ALCASA',
  'ALUCASA',
  'BAUXILUM',
  'BRIQCAR - VENPRECAR',
  'BRIQVEN - MATESIS',
  'CABELUM',
  'CARBONORCA',
  'COMSIGUA',
  'CONACAL',
  'COPAL',
  'CSN OTRAS PLANTAS',
  'CVG BRIQUETERA DEL ORINOCO',
  'CVG CASA MATRIZ',
  'CVG INTERNACIONAL',
  'CVG LOGISTICA',
  'FABRICA DE FABRICAS',
  'FERROCASA',
  'FERROMINERA',
  'FUNDEPORTE',
  'GRAFITOS DEL ORINOCO',
  'INSUBACOVI',
  'NAVIORCA',
  'PLANTA CASIMA',
  'REFRACTARIOS',
  'SERLACA',
  'SIDERURGICA NACIONAL',
  'SIDOR',
  'SRG GUAYANA',
  'TUBOS SIN COSTURAS',
  'VENALUM'
];

@Component({
  selector: 'app-ficha-medica-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatCardModule,
    MatListModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './ficha-medica-form.component.html',
  styleUrls: ['./ficha-medica-form.component.scss']
})
export class FichaMedicaFormComponent implements OnInit {
  fichaMedicaForm!: FormGroup;
  loading = false;
  uploadingFiles = false;
  submitSuccess = false;
  errorMessage: string | null = null;
  responseData: any = null;
  selectedFiles: File[] = [];
  clientId: string | null = null;
  
  // Dropdown options
  filialOptions = FILIAL_OPTIONS;
  condicionTrabajadorOptions = CONDICION_TRABAJADOR_OPTIONS;
  parentescoPacienteOptions = PARENTESCO_PACIENTE_OPTIONS;
  estadoOptions = ESTADO_OPTIONS;
  tipoSolicitudOptions = TIPO_SOLICITUD_OPTIONS; // Default options
  pacienteTitularOptions = PACIENTE_TITULAR_OPTIONS;

  constructor(
    private fb: FormBuilder,
    private itopService: ItopService,
    private snackBar: MatSnackBar,
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private title: Title,
    private domainClientService: DomainClientService
  ) { }

  ngOnInit() {
    // First, try to detect client from domain
    const domainDetectedClient = this.domainClientService.getClientFromDomain();
    
    // Get clientId from route parameter, if available
    this.route.paramMap.subscribe(params => {
      let routeClientId = params.get('clientId');
      
      // Priority: 1. Route parameter, 2. Domain detection, 3. Null
      this.clientId = routeClientId || domainDetectedClient;
      
      console.log('🔍 Client Detection Results:', {
        fromRoute: routeClientId,
        fromDomain: domainDetectedClient,
        finalClientId: this.clientId,
        currentUrl: window.location.href
      });

      // If we detected a client from domain but route is generic, redirect
      if (domainDetectedClient && !routeClientId && window.location.pathname === '/ficha-medica') {
        console.log(`🔄 Auto-redirecting to client-specific route for domain-detected client: ${domainDetectedClient}`);
        this.router.navigate(['/ficha-medica', domainDetectedClient]);
        return;
      }
      
      // Set PCVG-specific options if clientId is pcvg
      if (this.clientId === 'pcvg') {
        this.tipoSolicitudOptions = PCVG_TIPO_SOLICITUD_OPTIONS;
        this.pacienteTitularOptions = PCVG_PACIENTE_TITULAR_OPTIONS;
        this.filialOptions = PCVG_FILIAL_OPTIONS_CVG;
        console.log('Using PCVG-specific options for tipoSolicitud, pacienteTitular, and filial (CVG)');
        this.title.setTitle('LOGISTIKA');
      } else {
        // Set default title for other clients
        this.title.setTitle('Ficha Médica - La Mundial Forms');
      }
      
      this.createForm();
      
      // If we have a clientId, pre-fill some fields or customize the form
      if (this.clientId) {
        this.customizeFormForClient();
      }
    });
  }

  createForm() {
    // Base form configuration without filial field
    const baseFormConfig: any = {
      nombreTitular: ['', Validators.required],
      cedulaTitular: ['', Validators.required],
      emailGerente: ['', [Validators.required, Validators.email]],
      telefonoPaciente: ['', Validators.required],
      condicionTrabajador: ['', Validators.required],
      nombrePaciente: [''],
      cedulaPaciente: [''],
      fechaNacimiento: ['', Validators.required],
      parentescoPaciente: [''],
      pacienteTitular: ['', Validators.required],
      diagnostico: ['', Validators.required],
      estado: ['', Validators.required],
      direccion: ['', Validators.required],
      tipoSolicitud: ['', Validators.required],
      solicitud: ['', [Validators.required, Validators.minLength(10)]],
      siniestro: ['']
    };

    // Add filial field only if client is not pcvg
    if (this.clientId !== 'pcvg') {
      baseFormConfig.filial = ['', Validators.required];
    }

    this.fichaMedicaForm = this.fb.group(baseFormConfig);

    // Watch for changes on pacienteTitular to update validation
    this.fichaMedicaForm.get('pacienteTitular')?.valueChanges.subscribe(value => {
      this.updatePatientFieldsValidation(value);
    });
  }

  customizeFormForClient() {
    // Apply client-specific customizations
    if (this.clientId && this.clientId !== 'pcvg') {
      // Only set filial for non-pcvg clients
      this.fichaMedicaForm.patchValue({
        filial: this.getFilialForClient(),
      });
    }
  }

  // Example method to get filial based on clientId
  getFilialForClient(): string {
    // If clientId is pcvg, return a valid PCVG filial option
    if (this.clientId === 'pcvg') {
      // Return the first option from the new CVG list as default
      return PCVG_FILIAL_OPTIONS_CVG[0] || ''; 
    }
    
    // For other clients, use the mapping
    const clientToFilialMap: {[key: string]: string} = {
      'PDVSA': 'Sede Principal',
      'CHEVRON': 'Sucursal A',
      'SHELL': 'Sucursal B',
      // Add more mappings as needed
    };
    
    return clientToFilialMap[this.clientId || ''] || '';
  }

  // Fill the form with test data
  fillWithTestData() {
    // Generate random pacienteTitular value (SI or NO)
    const isTitular = Math.random() > 0.5 ? 'SI' : 'NO';
    
    // Base form values without filial
    const baseFormValues: any = {
      nombreTitular: 'John Doe',
      cedulaTitular: '12345678',
      emailGerente: 'gerente@example.com',
      telefonoPaciente: '0414-1234567',
      condicionTrabajador: 'ACTIVO',
      fechaNacimiento: new Date(1990, 0, 1), // January 1, 1990
      pacienteTitular: isTitular, // Randomly set SI or NO
      diagnostico: 'Diagnóstico de prueba',
      estado: 'Distrito Capital',
      direccion: 'Dirección de prueba',
      tipoSolicitud: this.tipoSolicitudOptions[Math.floor(Math.random() * this.tipoSolicitudOptions.length)],
      solicitud: 'Esta es una solicitud de prueba para el formulario de ficha médica.',
      siniestro: 'SIN-2023-001'
    };

    // Add filial field only if it exists in the form (not for pcvg clients)
    if (this.fichaMedicaForm.get('filial')) {
      baseFormValues.filial = this.filialOptions[Math.floor(Math.random() * this.filialOptions.length)];
    }

    // First patch with basic fields
    this.fichaMedicaForm.patchValue(baseFormValues);
    
    // Then handle the conditional fields based on pacienteTitular value
    if (isTitular === 'NO') {
      this.fichaMedicaForm.patchValue({
        nombrePaciente: 'Jane Smith',
        cedulaPaciente: '87654321',
        parentescoPaciente: this.parentescoPacienteOptions[Math.floor(Math.random() * this.parentescoPacienteOptions.length)]
      });
    } else {
      // If pacienteTitular is SI, copy values from titular
      this.fichaMedicaForm.patchValue({
        nombrePaciente: 'John Doe',
        cedulaPaciente: '12345678',
        parentescoPaciente: 'TITULAR'
      });
    }
  }

  onSubmit() {
    if (this.fichaMedicaForm.invalid) {
      this.markFormGroupTouched(this.fichaMedicaForm);
      this.snackBar.open('Por favor complete todos los campos requeridos', 'Cerrar', {
        duration: 5000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.loading = true;
    this.errorMessage = null;
    this.submitSuccess = false;

    // Get form values and ensure condicionTrabajador is uppercase
    const formValues = { ...this.fichaMedicaForm.value };

    // Remove solicitante field handling - no longer needed
    
    // Always make condicionTrabajador uppercase
    if (formValues.condicionTrabajador) {
      formValues.condicionTrabajador = formValues.condicionTrabajador.toUpperCase();
    }
    
    // Always make pacienteTitular uppercase for all clients
    if (formValues.pacienteTitular) {
      formValues.pacienteTitular = formValues.pacienteTitular.toUpperCase();
      console.log('Converting pacienteTitular to uppercase:', formValues.pacienteTitular);
    }

    const fichaMedica: FichaMedica = {
      ...formValues,
      // Set default title and description - ensure we use the correct patient name
      title: formValues.tipoSolicitud ? 
             `Ficha Médica: ${formValues.tipoSolicitud} para ${formValues.nombrePaciente || formValues.nombreTitular || 'paciente'}` :
             `Ficha Médica para ${formValues.nombrePaciente || formValues.nombreTitular || 'paciente'}`,
      description: formValues.tipoSolicitud ?
                  `Solicitud de ${formValues.tipoSolicitud} para ${formValues.nombrePaciente || formValues.nombreTitular || 'paciente'}` :
                  `Solicitud médica para ${formValues.nombrePaciente || formValues.nombreTitular || 'paciente'}`
    };

    // Debug logging for the form values that will be mapped to the correct field names
    console.log('Form values before mapping to API field names:', {
      // Source values from the form
      filial: fichaMedica.filial || 'N/A (not used for this client)', // Will be mapped to nomFilial
      nombreTitular: fichaMedica.nombreTitular, // Will be mapped to nomTitular
      cedulaTitular: fichaMedica.cedulaTitular,
      emailGerente: fichaMedica.emailGerente,
      telefonoPaciente: fichaMedica.telefonoPaciente,
      condicionTrabajador: fichaMedica.condicionTrabajador, // Will be mapped to condicion (now in uppercase)
      parentescoPaciente: fichaMedica.parentescoPaciente, // Will be mapped to parentesco
      pacienteTitular: fichaMedica.pacienteTitular, // Direct field for pacienteTitular (always in uppercase)
      nombrePaciente: fichaMedica.nombrePaciente, // Will be mapped to nomPaciente
      cedulaPaciente: fichaMedica.cedulaPaciente,
      fechaNacimiento: fichaMedica.fechaNacimiento, // Will be mapped to fechaNacPaciente
      diagnostico: fichaMedica.diagnostico,
      estado: fichaMedica.estado,
      direccion: fichaMedica.direccion,
      tipoSolicitud: fichaMedica.tipoSolicitud,
      solicitud: fichaMedica.solicitud,
      siniestro: fichaMedica.siniestro,
      clientId: this.clientId // Add the clientId to the data sent to the service
    });

    // Add an extra log for PCVG client to verify form values
    if (this.clientId === 'pcvg') {
      console.log('PCVG SPECIFIC VALUES:', {
        pacienteTitular: fichaMedica.pacienteTitular, // Always uppercase (for all clients)
        tipoSolicitud: fichaMedica.tipoSolicitud,     // Should use PCVG-specific options
        filial: 'N/A (not used for PCVG)'             // Filial field not used for PCVG
      });
    }

    // Ensure the title and description are never empty
    if (!fichaMedica.title) {
      const patientName = fichaMedica.nombrePaciente || fichaMedica.nombreTitular || 'paciente';
      fichaMedica.title = fichaMedica.tipoSolicitud ? 
        `Ficha Médica: ${fichaMedica.tipoSolicitud} para ${patientName}` :
        `Ficha Médica para ${patientName}`;
      console.log('Setting default title:', fichaMedica.title);
    }

    if (!fichaMedica.description) {
      const patientName = fichaMedica.nombrePaciente || fichaMedica.nombreTitular || 'paciente';
      fichaMedica.description = fichaMedica.tipoSolicitud ?
        `Solicitud de ${fichaMedica.tipoSolicitud} para ${patientName}` :
        `Solicitud médica para ${patientName}`;
      console.log('Setting default description:', fichaMedica.description);
    }

    // Use the clientId in the API request
    this.itopService.createFichaMedica(fichaMedica, this.clientId)
      .subscribe({
        next: (response) => {
          this.loading = false;
          this.submitSuccess = true;
          this.responseData = response;
          
          console.log('Ficha Médica created successfully:', response);
          this.snackBar.open('¡Ficha Médica enviada con éxito!', 'Cerrar', {
            duration: 5000,
            panelClass: ['success-snackbar']
          });

          // If there are files to upload, do that now
          if (this.selectedFiles.length > 0 && response.objects) {
            const ticketId = this.getTicketIdFromResponse(response);
            if (ticketId) {
              this.uploadFiles(ticketId);
            } else {
              console.error('Could not get ticket ID from response');
            }
          }
        },
        error: (error) => {
          this.loading = false;
          this.errorMessage = this.getSafeErrorMessage(error);
          console.error('Error creating ficha médica:', error);
          this.snackBar.open(this.errorMessage || 'Error desconocido', 'Cerrar', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
  }

  // Helper method to mark all form controls as touched
  markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  /**
   * Sanitizes error messages to provide user-friendly Spanish messages
   * without exposing sensitive information like tokens or technical details
   */
  private getSafeErrorMessage(error: any): string {
    // Default friendly message in Spanish
    const defaultMessage = 'Ha ocurrido un error al procesar su solicitud. Por favor, inténtelo de nuevo más tarde.';
    
    // If no error object, return default
    if (!error) {
      return defaultMessage;
    }

    // Check for common HTTP status codes and provide appropriate Spanish messages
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

    // Always check if the error message contains sensitive information first
    if (error.message && typeof error.message === 'string') {
      // If the error message contains sensitive info, don't use it
      if (this.containsSensitiveInfo(error.message)) {
        console.error('Filtered sensitive error message:', error.message);
        return defaultMessage;
      }
      
      // Safe to check for patterns in non-sensitive messages
      const message = error.message.toLowerCase();
      
      // Network-related errors
      if (message.includes('network') || message.includes('connection') || message.includes('timeout')) {
        return 'Error de conexión. Por favor, verifique su conexión a internet e inténtelo nuevamente.';
      }
      
      // Authentication-related errors (but don't expose token details)
      if (message.includes('auth') || message.includes('unauthorized')) {
        return 'Error de autenticación. Por favor, recargue la página e inténtelo nuevamente.';
      }
      
      // Validation errors
      if (message.includes('validation') || message.includes('invalid')) {
        return 'Los datos ingresados no son válidos. Por favor, revise la información.';
      }
      
      // File-related errors
      if (message.includes('file') || message.includes('upload')) {
        return 'Error al procesar los archivos adjuntos. Verifique que los archivos sean válidos y no excedan 50MB.';
      }
    }

    // Check API error messages but filter sensitive content
    if (error.error && error.error.message && typeof error.error.message === 'string') {
      const apiMessage = error.error.message;
      // Only use API message if it doesn't contain sensitive information
      if (!this.containsSensitiveInfo(apiMessage)) {
        return apiMessage;
      }
    }

    // Log the actual error for debugging (but not shown to user)
    console.error('Original error details (for debugging):', error);
    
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

  // Extract ticket ID from the response
  getTicketIdFromResponse(response: any): number | null {
    try {
      // Loop through the objects to find the first UserRequest
      for (const key in response.objects) {
        if (key.startsWith('UserRequest::')) {
          return parseInt(key.split('::')[1], 10);
        }
      }
    } catch (error) {
      console.error('Error extracting ticket ID:', error);
    }
    return null;
  }

  // Extract friendly ticket name from the response
  getTicketFriendlyName(response: any): string | null {
    try {
      // Loop through the objects to find the first UserRequest
      for (const key in response.objects) {
        if (key.startsWith('UserRequest::')) {
          return response.objects[key].fields.friendlyname;
        }
      }
    } catch (error) {
      console.error('Error extracting ticket friendly name:', error);
    }
    return null;
  }

  // Handle file selection
  onFileSelected(event: any) {
    const files = event.target.files;
    if (files) {
      const maxSizeBytes = 50 * 1024 * 1024; // 50MB
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      
      // Array to keep track of invalid files
      const invalidFiles: { file: File, reason: string }[] = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Validate file size
        if (file.size > maxSizeBytes) {
          invalidFiles.push({ file, reason: 'size' });
          continue;
        }
        
        // Validate file type
        if (!validTypes.includes(file.type)) {
          invalidFiles.push({ file, reason: 'type' });
          continue;
        }
        
        // Add valid file
        this.selectedFiles.push(file);
      }
      
      // Show error messages for invalid files
      if (invalidFiles.length > 0) {
        const sizeErrors = invalidFiles.filter(item => item.reason === 'size');
        const typeErrors = invalidFiles.filter(item => item.reason === 'type');
        
        let errorMessage = '';
        
        if (sizeErrors.length > 0) {
          errorMessage += `${sizeErrors.length} archivo(s) exceden el tamaño máximo de 50MB. `;
        }
        
        if (typeErrors.length > 0) {
          errorMessage += `${typeErrors.length} archivo(s) tienen un formato no válido. `;
        }
        
        this.snackBar.open(errorMessage, 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
      
      // Clear input to allow selecting the same file again
      event.target.value = '';
    }
  }

  removeFile(index: number) {
    if (index >= 0 && index < this.selectedFiles.length) {
      this.selectedFiles.splice(index, 1);
    }
  }

  // Upload selected files to the ticket
  uploadFiles(ticketId: number) {
    if (this.selectedFiles.length === 0) {
      return;
    }

    this.uploadingFiles = true;
    console.log(`Uploading ${this.selectedFiles.length} files to ticket ${ticketId}`);

    // Create observables for each file upload
    const uploads = this.selectedFiles.map(file => 
      this.itopService.uploadAttachment(file, ticketId).pipe(
        catchError(error => {
          console.error(`Error uploading file ${file.name}:`, error);
          return of({ success: false, fileName: file.name, error });
        })
      )
    );

    // Execute all uploads in parallel
    forkJoin(uploads).subscribe({
      next: (results) => {
        console.log('All uploads completed:', results);
        this.uploadingFiles = false;
        const successCount = results.filter((result: any) => result.success !== false).length;
        
        this.snackBar.open(`${successCount} de ${this.selectedFiles.length} archivos subidos con éxito`, 'Cerrar', {
          duration: 5000
        });
      },
      error: (error) => {
        console.error('Error during uploads:', error);
        this.uploadingFiles = false;
        this.snackBar.open(this.getSafeErrorMessage(error), 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  // Reset the form and clear the state
  resetForm() {
    this.fichaMedicaForm.reset();
    this.submitSuccess = false;
    this.selectedFiles = [];
    
    // If we have a clientId, customize the form again
    if (this.clientId) {
      this.customizeFormForClient();
    }
  }

  // Navigate back to previous page
  navigateToHome() {
    this.location.back();
  }

  // Update validation rules based on pacienteTitular value
  updatePatientFieldsValidation(pacienteTitular: string) {
    const nombrePacienteControl = this.fichaMedicaForm.get('nombrePaciente');
    const cedulaPacienteControl = this.fichaMedicaForm.get('cedulaPaciente');
    const parentescoControl = this.fichaMedicaForm.get('parentescoPaciente');
    
    if (pacienteTitular === 'NO') {
      // When pacienteTitular is NO, these fields are required
      nombrePacienteControl?.setValidators([Validators.required]);
      cedulaPacienteControl?.setValidators([Validators.required]);
      parentescoControl?.setValidators([Validators.required]);
    } else {
      // When pacienteTitular is SI, these fields should be optional
      nombrePacienteControl?.clearValidators();
      cedulaPacienteControl?.clearValidators();
      parentescoControl?.clearValidators();
      
      // Optionally, we could set the values based on the titular information
      if (pacienteTitular === 'SI') {
        const nombreTitular = this.fichaMedicaForm.get('nombreTitular')?.value;
        const cedulaTitular = this.fichaMedicaForm.get('cedulaTitular')?.value;
        
        if (nombreTitular) {
          nombrePacienteControl?.setValue(nombreTitular);
        }
        
        if (cedulaTitular) {
          cedulaPacienteControl?.setValue(cedulaTitular);
        }
        
        parentescoControl?.setValue('TITULAR');
      }
    }
    
    // Update validity of controls
    nombrePacienteControl?.updateValueAndValidity();
    cedulaPacienteControl?.updateValueAndValidity();
    parentescoControl?.updateValueAndValidity();
  }
} 