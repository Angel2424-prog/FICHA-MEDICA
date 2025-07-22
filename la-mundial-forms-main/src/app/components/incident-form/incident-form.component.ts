import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ItopService } from '../../services/itop.service';
import { Incident } from '../../models/incident.model';

@Component({
  selector: 'app-incident-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatToolbarModule
  ],
  templateUrl: './incident-form.component.html',
  styleUrls: ['./incident-form.component.scss']
})
export class IncidentFormComponent implements OnInit {
  incidentForm: FormGroup;
  loading = false;
  services: any[] = [];
  serviceSubcategories: any[] = [];
  originOptions = [
    { value: 'monitoring', label: 'Monitoring' },
    { value: 'phone', label: 'Phone Call' },
    { value: 'email', label: 'Email' },
    { value: 'self-service', label: 'Self-Service' }
  ];

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private itopService: ItopService,
    private snackBar: MatSnackBar
  ) {
    this.incidentForm = this.formBuilder.group({
      org_id: ['SELECT Organization WHERE name = "Demo"', Validators.required], // Default org, replace with your actual org
      title: ['', Validators.required],
      description: ['', Validators.required],
      service_id: ['', Validators.required],
      servicesubcategory_id: ['', Validators.required],
      impact: ['3'], // Default to low impact
      urgency: ['3'], // Default to low urgency
      origin: ['self-service'] // Default origin
    });
  }

  ngOnInit(): void {
    this.loadServices();

    // Listen for service changes to load subcategories
    this.incidentForm.get('service_id')?.valueChanges.subscribe(serviceId => {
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
    if (this.incidentForm.invalid) {
      return;
    }

    this.loading = true;
    const incidentData: Incident = this.incidentForm.value;

    this.itopService.createIncident(incidentData).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.code === 0) {
          this.snackBar.open('Incident created successfully!', 'Close', {
            duration: 5000
          });
          this.incidentForm.reset({
            org_id: 'SELECT Organization WHERE name = "Demo"',
            impact: '3',
            urgency: '3',
            origin: 'self-service'
          });
        } else {
          this.snackBar.open(`Error: ${response.message}`, 'Close', {
            duration: 5000
          });
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error creating incident', error);
        this.snackBar.open('Error creating incident. Please try again.', 'Close', {
          duration: 5000
        });
      }
    });
  }

  switchToTicketForm(): void {
    this.router.navigate(['/ticket']);
  }
} 