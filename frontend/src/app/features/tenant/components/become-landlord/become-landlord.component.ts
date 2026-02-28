import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-become-landlord',
  templateUrl: './become-landlord.component.html',
  styleUrls: ['./become-landlord.component.scss']
})
export class BecomeLandlordComponent implements OnInit {
  applicationForm: FormGroup;
  loading = false;
  checkingStatus = true;
  hasApplication = false;
  applicationStatus: 'pending' | 'approved' | 'rejected' | null = null;
  rejectionReason: string | null = null;
  selectedDocuments: File[] = [];
  documentPreviews: string[] = [];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.applicationForm = this.fb.group({
      business_name: [''],
      business_address: [''],
      phone: [''],
      documents: [null]
    });
  }

  ngOnInit(): void {
    this.checkApplicationStatus();
  }

  checkApplicationStatus(): void {
    this.checkingStatus = true;
    this.apiService.getLandlordApplicationStatus().subscribe({
      next: (response) => {
        this.checkingStatus = false;
        if (response.has_application) {
          this.hasApplication = true;
          this.applicationStatus = response.status || null;
          if (response.landlord?.rejection_reason) {
            this.rejectionReason = response.landlord.rejection_reason;
          }
        }
      },
      error: () => {
        this.checkingStatus = false;
      }
    });
  }

  onDocumentSelect(event: any): void {
    const files = Array.from(event.target.files) as File[];
    this.selectedDocuments = [...this.selectedDocuments, ...files];
    
    // Create previews for images
    this.documentPreviews = [];
    this.selectedDocuments.forEach((file, index) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.documentPreviews[index] = e.target.result;
        };
        reader.readAsDataURL(file);
      }
    });
  }

  removeDocument(index: number): void {
    this.selectedDocuments.splice(index, 1);
    this.documentPreviews.splice(index, 1);
  }

  applyAsLandlord(): void {
    if (this.applicationForm.invalid) {
      this.snackBar.open('Please fill in all required fields', 'Close', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.loading = true;
    
    const formData = new FormData();
    formData.append('business_name', this.applicationForm.value.business_name || '');
    formData.append('business_address', this.applicationForm.value.business_address || '');
    formData.append('phone', this.applicationForm.value.phone || '');
    
    // Append documents
    this.selectedDocuments.forEach((file, index) => {
      formData.append(`documents[${index}]`, file);
    });

    this.apiService.applyAsLandlord(formData).subscribe({
      next: (response) => {
        this.loading = false;
        this.snackBar.open(
          'Application submitted successfully! Waiting for admin approval.',
          'Close',
          {
            duration: 5000,
            panelClass: ['success-snackbar']
          }
        );
        
        // Reset form
        this.applicationForm.reset();
        this.selectedDocuments = [];
        this.documentPreviews = [];
        
        // Refresh user data
        this.authService.getCurrentUser().subscribe({
          next: (user) => {
            // User data will be updated
          }
        });
        
        // Check status again
        setTimeout(() => {
          this.checkApplicationStatus();
        }, 1000);
      },
      error: (error) => {
        this.loading = false;
        const message = error.error?.message || 'Failed to submit application. Please try again.';
        this.snackBar.open(message, 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  goToDashboard(): void {
    if (this.authService.isLandlord() && this.authService.isLandlordApproved()) {
      this.router.navigate(['/landlord/dashboard']);
    } else {
      this.router.navigate(['/tenant/dashboard']);
    }
  }
}

