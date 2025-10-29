import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatDividerModule } from '@angular/material/divider';
import { ItopService } from '../../services/itop.service';
import { Ticket } from '../../models/ticket.model';

@Component({
  selector: 'app-ticket-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatRadioModule,
    MatCheckboxModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatToolbarModule,
    MatDividerModule
  ],
  templateUrl: './ticket-form.component.html',
  styleUrls: ['./ticket-form.component.scss']
})
export class TicketFormComponent implements OnInit {
  ticketForm: FormGroup;
  loading = false;
  services: any[] = [];
  serviceSubcategories: any[] = [];
  
  // Options for dropdowns
  incidentTypes = [
    { value: 'hardware', label: 'Hardware' },
    { value: 'software', label: 'Software' },
    { value: 'network', label: 'Network' },
    { value: 'other', label: 'Other' }
  ];
  
  locations = [
    { value: 'main_office', label: 'Main Office' },
    { value: 'branch_a', label: 'Branch A' },
    { value: 'branch_b', label: 'Branch B' },
    { value: 'remote', label: 'Remote/Home Office' }
  ];

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private itopService: ItopService,
    private snackBar: MatSnackBar
  ) {
    this.ticketForm = this.formBuilder.group({
      org_id: ['SELECT Organization WHERE name = "Demo"', Validators.required], // Default org
      title: ['', Validators.required],
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      incident_type: ['', Validators.required],
      location: ['', Validators.required],
      service_id: ['', Validators.required],
      servicesubcategory_id: ['', Validators.required],
      description: ['', Validators.required],
      impact: ['3'], // Default to low impact
      urgency: ['3'], // Default to low urgency
      agree_terms: [false, Validators.requiredTrue]
    });
  }

  ngOnInit(): void {
    this.loadServices();

    // Listen for service changes to load subcategories
    this.ticketForm.get('service_id')?.valueChanges.subscribe(serviceId => {
      if (serviceId) {
        this.loadServiceSubcategories(serviceId);
      } else {
        this.serviceSubcategories = [];
      }
    });
  }

  loadServices(): void {
    this.itopService.getServices().subscribe({
      next: (response) => {
        if (response.code === 0) {
          // Extract services from the response
          this.services = Object.values(response.objects || {}).map((obj: any) => ({
            id: obj.key,
            name: obj.fields.name
          }));
        }
      },
      error: (error) => {
        console.error('Error loading services', error);
        this.snackBar.open('Error loading services. Please try again.', 'Close', {
          duration: 5000
        });
      }
    });
  }

  loadServiceSubcategories(serviceId: string): void {
    this.itopService.getServiceSubcategories(serviceId).subscribe({
      next: (response) => {
        if (response.code === 0) {
          // Extract subcategories from the response
          this.serviceSubcategories = Object.values(response.objects || {}).map((obj: any) => ({
            id: obj.key,
            name: obj.fields.name
          }));
        }
      },
      error: (error) => {
        console.error('Error loading service subcategories', error);
        this.snackBar.open('Error loading service subcategories. Please try again.', 'Close', {
          duration: 5000
        });
      }
    });
  }

  onSubmit(): void {
    if (this.ticketForm.invalid) {
      return;
    }

    this.loading = true;
    
    // Create ticket data from form
    const formValues = this.ticketForm.value;
    
    // Create caller info based on form values
    const caller_id = {
      name: formValues.name,
      first_name: formValues.name.split(' ')[0], // Simple extraction of first name
      email: formValues.email,
      phone: formValues.phone
    };
    
    // Prepare ticket data for API
    const ticketData: Ticket = {
      org_id: formValues.org_id,
      caller_id: caller_id,
      title: formValues.title,
      description: formValues.description,
      service_id: formValues.service_id,
      servicesubcategory_id: formValues.servicesubcategory_id,
      impact: formValues.impact,
      urgency: formValues.urgency,
      // Add custom fields to public_log
      public_log: `Incident Type: ${formValues.incident_type}\nLocation: ${formValues.location}`
    };

    this.itopService.createTicket(ticketData).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.code === 0) {
          this.snackBar.open('Ticket created successfully!', 'Close', {
            duration: 5000
          });
          this.ticketForm.reset({
            org_id: 'SELECT Organization WHERE name = "Demo"',
            impact: '3',
            urgency: '3',
            agree_terms: false
          });
        } else {
          this.snackBar.open(`Error: ${response.message}`, 'Close', {
            duration: 5000
          });
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error creating ticket', error);
        this.snackBar.open('Error creating ticket. Please try again.', 'Close', {
          duration: 5000
        });
      }
    });
  }

  switchToIncidentForm(): void {
    this.router.navigate(['/incident']);
  }
} 