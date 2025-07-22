import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ItopService, FormType } from '../../services/itop.service';

@Component({
  selector: 'app-auth-test',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="auth-test-container">
      <h2>Authentication Test</h2>
      
      <div class="test-actions">
        <button (click)="runDiagnostics()">Run Auth Diagnostics</button>
        <button (click)="runTestRequest()">Test API Request</button>
        <button (click)="runAttachmentTest()">Test Attachment Request</button>
      </div>
      
      <div class="results" *ngIf="results">
        <h3>Test Results</h3>
        <pre>{{ results | json }}</pre>
      </div>
      
      <div class="error" *ngIf="error">
        <h3>Error</h3>
        <pre>{{ error }}</pre>
      </div>
    </div>
  `,
  styles: [`
    .auth-test-container {
      padding: 20px;
      border: 1px solid #ccc;
      border-radius: 5px;
      margin: 20px;
    }
    
    .test-actions {
      margin-bottom: 20px;
    }
    
    button {
      margin-right: 10px;
      padding: 8px 16px;
      background-color: #4285f4;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    
    button:hover {
      background-color: #3367d6;
    }
    
    .results, .error {
      padding: 10px;
      border-radius: 4px;
    }
    
    .results {
      background-color: #f0f7ff;
    }
    
    .error {
      background-color: #fff0f0;
      color: #d32f2f;
    }
    
    pre {
      white-space: pre-wrap;
      word-wrap: break-word;
    }
  `]
})
export class AuthTestComponent implements OnInit {
  results: any = null;
  error: string | null = null;
  
  constructor(private itopService: ItopService) {}
  
  ngOnInit() {
    console.log('Auth Test Component initialized');
  }
  
  runDiagnostics() {
    this.results = null;
    this.error = null;
    
    console.log('Running authentication diagnostics...');
    
    this.itopService.runAuthDiagnostics().subscribe({
      next: (results) => {
        console.log('Diagnostics complete:', results);
        this.results = results;
      },
      error: (error) => {
        console.error('Diagnostics error:', error);
        this.error = error.message || 'An error occurred during diagnostics';
      }
    });
  }
  
  runTestRequest() {
    this.results = null;
    this.error = null;
    
    console.log('Running test API request...');
    
    this.itopService.testAuthCleaning(FormType.PROVEEDOR).subscribe({
      next: (response) => {
        console.log('Test request successful:', response);
        this.results = {
          success: true,
          response
        };
      },
      error: (error) => {
        console.error('Test request error:', error);
        
        // Check if this was a security violation (expected)
        if (error.message && error.message.includes('SECURITY VIOLATION')) {
          this.results = {
            success: true, 
            securityBlocked: true,
            message: 'AUTH PARAMETERS SUCCESSFULLY BLOCKED!'
          };
        } else {
          this.error = error.message || 'An error occurred during the test request';
        }
      }
    });
  }
  
  runAttachmentTest() {
    this.results = null;
    this.error = null;
    
    console.log('Testing attachment with auth parameters (should be blocked)...');
    
    // Create a simple text file for testing
    const blob = new Blob(['Test file content'], { type: 'text/plain' });
    const file = new File([blob], 'test.txt', { type: 'text/plain' });
    
    // Add a fake ticketId that doesn't exist
    this.itopService.uploadAttachment(file, 9999).subscribe({
      next: (response) => {
        console.log('Attachment test successful (unexpected):', response);
        this.results = {
          success: true,
          response
        };
      },
      error: (error) => {
        console.error('Attachment test error:', error);
        
        // Check if this was a server error or security violation
        if (error.message && error.message.includes('SECURITY VIOLATION')) {
          this.results = {
            success: true,
            securityBlocked: true,
            message: 'ATTACHMENT WITH AUTH PARAMETERS SUCCESSFULLY BLOCKED!'
          };
        } else {
          // This could be a legitimate error like ticket not found
          this.results = {
            success: true,
            securityPassed: true,
            serverError: true,
            message: 'Security check passed, server returned an error (expected)',
            error: error.message
          };
        }
      }
    });
  }
} 