import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, Property } from '../../../../core/services/api.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-property-form',
  templateUrl: './property-form.component.html',
  styleUrls: ['./property-form.component.scss']
})
export class PropertyFormComponent implements OnInit {
  propertyForm: FormGroup;
  loading = false;
  isEditMode = false;
  propertyId: number | null = null;
  selectedImages: File[] = [];
  previewImages: string[] = [];
  existingImages: any[] = [];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {
    this.propertyForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(255)]],
      description: ['', [Validators.required]],
      type: ['rent', [Validators.required]],
      price: ['', [Validators.required, Validators.min(0)]],
      address: ['', [Validators.required]],
      city: ['Tacloban City', [Validators.required]],
      state: ['Leyte', [Validators.required]],
      zip_code: ['', [Validators.required]],
      bedrooms: [null],
      bathrooms: [null],
      area: [null],
      status: ['available']
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.propertyId = +id;
      this.loadProperty(+id);
    }
  }

  loadProperty(id: number): void {
    this.loading = true;
    this.apiService.getLandlordProperties().subscribe({
      next: (properties) => {
        const property = properties.find(p => p.id === id);
        if (property) {
          this.propertyForm.patchValue({
            title: property.title,
            description: property.description,
            type: property.type,
            price: property.price,
            address: property.address,
            city: property.city,
            state: property.state,
            zip_code: property.zip_code,
            bedrooms: property.bedrooms,
            bathrooms: property.bathrooms,
            area: property.area,
            status: property.status
          });
          if (property.images) {
            this.existingImages = property.images;
          }
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snackBar.open('Failed to load property', 'Close', { duration: 3000 });
      }
    });
  }

  onImageSelect(event: any): void {
    const files = Array.from(event.target.files) as File[];
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    const maxTotalSize = 50 * 1024 * 1024; // 50MB total
    
    // Check file sizes
    const invalidFiles: File[] = [];
    let totalSize = this.selectedImages.reduce((sum, file) => sum + file.size, 0);
    
    files.forEach(file => {
      if (file.size > maxSize) {
        invalidFiles.push(file);
      } else {
        totalSize += file.size;
        if (totalSize > maxTotalSize) {
          invalidFiles.push(file);
        } else {
          this.selectedImages.push(file);
        }
      }
    });
    
    if (invalidFiles.length > 0) {
      this.snackBar.open(
        `Some files are too large. Maximum file size is 5MB per image, and total size should not exceed 50MB.`,
        'Close',
        { duration: 5000, panelClass: ['error-snackbar'] }
      );
    }
    
    // Create previews for valid images
    this.selectedImages.forEach((file, index) => {
      if (file.type.startsWith('image/') && !this.previewImages[index]) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          if (!this.previewImages[index]) {
            this.previewImages[index] = e.target.result;
          }
        };
        reader.readAsDataURL(file);
      }
    });
    
    // Reset file input
    if (event.target) {
      event.target.value = '';
    }
  }

  removeImage(index: number): void {
    this.selectedImages.splice(index, 1);
    this.previewImages.splice(index, 1);
  }

  removeExistingImage(imageId: number): void {
    if (this.propertyId && confirm('Are you sure you want to delete this image?')) {
      this.apiService.deletePropertyImage(this.propertyId, imageId).subscribe({
        next: () => {
          this.existingImages = this.existingImages.filter(img => img.id !== imageId);
          this.snackBar.open('Image deleted successfully', 'Close', { duration: 3000 });
        },
        error: (error) => {
          this.snackBar.open(error.error?.message || 'Failed to delete image', 'Close', { duration: 3000 });
        }
      });
    }
  }

  onSubmit(): void {
    // Mark all fields as touched to show validation errors
    Object.keys(this.propertyForm.controls).forEach(key => {
      this.propertyForm.get(key)?.markAsTouched();
    });
    
    if (!this.propertyForm.valid) {
      this.snackBar.open('Please fill in all required fields correctly', 'Close', { duration: 3000 });
      return;
    }
    
    this.loading = true;
    const formData = new FormData();
    const formValue = this.propertyForm.value;
    
    // Validate and prepare all required fields
    const title = formValue.title ? String(formValue.title).trim() : '';
    const description = formValue.description ? String(formValue.description).trim() : '';
    const type = formValue.type || 'rent';
    const price = formValue.price !== null && formValue.price !== undefined && formValue.price !== '' 
      ? Number(formValue.price) 
      : null;
    const address = formValue.address ? String(formValue.address).trim() : '';
    const city = formValue.city ? String(formValue.city).trim() : 'Tacloban City';
    const state = formValue.state ? String(formValue.state).trim() : 'Leyte';
    const zipCode = formValue.zip_code ? String(formValue.zip_code).trim() : '';
    
    // Validate required fields
    if (!title) {
      this.snackBar.open('Property title is required', 'Close', { duration: 3000 });
      this.loading = false;
      return;
    }
    if (!description) {
      this.snackBar.open('Property description is required', 'Close', { duration: 3000 });
      this.loading = false;
      return;
    }
    if (price === null || isNaN(price) || price < 0) {
      this.snackBar.open('Please enter a valid price (must be a number >= 0)', 'Close', { duration: 3000 });
      this.loading = false;
      return;
    }
    if (!address) {
      this.snackBar.open('Address is required', 'Close', { duration: 3000 });
      this.loading = false;
      return;
    }
    if (!zipCode) {
      this.snackBar.open('Zip code is required', 'Close', { duration: 3000 });
      this.loading = false;
      return;
    }
    
    // Append required fields
    formData.append('title', title);
    formData.append('description', description);
    formData.append('type', type);
    formData.append('price', String(price));
    formData.append('address', address);
    formData.append('city', city);
    formData.append('state', state);
    formData.append('zip_code', zipCode);
    
    // Optional numeric fields - only append if they have valid numeric values
    if (formValue.bedrooms !== null && formValue.bedrooms !== '' && formValue.bedrooms !== undefined && !isNaN(Number(formValue.bedrooms))) {
      formData.append('bedrooms', Number(formValue.bedrooms).toString());
    }
    if (formValue.bathrooms !== null && formValue.bathrooms !== '' && formValue.bathrooms !== undefined && !isNaN(Number(formValue.bathrooms))) {
      formData.append('bathrooms', Number(formValue.bathrooms).toString());
    }
    if (formValue.area !== null && formValue.area !== '' && formValue.area !== undefined && !isNaN(Number(formValue.area))) {
      formData.append('area', Number(formValue.area).toString());
    }
    
    // Status only for edit mode (not sent on create)
    if (this.isEditMode && formValue.status) {
      formData.append('status', formValue.status);
    }

    // Add images - Laravel expects images[0], images[1], etc.
    this.selectedImages.forEach((image, index) => {
      formData.append(`images[${index}]`, image, image.name);
    });

      if (this.isEditMode && this.propertyId) {
        // For updates, always use FormData if there are new images, otherwise use JSON
        if (this.selectedImages.length > 0) {
          // Use FormData for update with images
          this.apiService.updateProperty(this.propertyId, formData).subscribe({
            next: (response) => {
              this.loading = false;
              this.snackBar.open('Property updated successfully!', 'Close', { duration: 3000 });
              this.router.navigate(['/landlord/properties']);
            },
            error: (error) => {
              this.loading = false;
              let errorMessage = 'Failed to update property';
              
              if (error.error) {
                if (error.error.errors) {
                  // Laravel validation errors
                  const errors = error.error.errors;
                  const errorMessages: string[] = [];
                  Object.keys(errors).forEach(key => {
                    if (Array.isArray(errors[key])) {
                      errors[key].forEach((msg: string) => {
                        errorMessages.push(`${key}: ${msg}`);
                      });
                    } else {
                      errorMessages.push(`${key}: ${errors[key]}`);
                    }
                  });
                  errorMessage = errorMessages.join('\n') || errorMessage;
                } else if (error.error.message) {
                  errorMessage = error.error.message;
                }
              }
              
              this.snackBar.open(errorMessage, 'Close', { 
                duration: 7000,
                panelClass: ['error-snackbar']
              });
            }
          });
        } else {
          // No new images, just update property data as JSON
          const updateData: any = { ...this.propertyForm.value };
          this.apiService.updateProperty(this.propertyId, updateData).subscribe({
            next: () => {
              this.loading = false;
              this.snackBar.open('Property updated successfully!', 'Close', { duration: 3000 });
              this.router.navigate(['/landlord/properties']);
            },
            error: (error) => {
              this.loading = false;
              this.snackBar.open(error.error?.message || 'Failed to update property', 'Close', { duration: 3000 });
            }
          });
        }
      } else {
        // Create property
        this.apiService.createProperty(formData).subscribe({
          next: () => {
            this.loading = false;
            this.snackBar.open('Property created successfully!', 'Close', { duration: 3000 });
            this.router.navigate(['/landlord/properties']);
          },
          error: (error) => {
            this.loading = false;
            let errorMessage = 'Failed to create property';
            
            if (error.error) {
              if (error.error.errors) {
                // Laravel validation errors
                const errors = error.error.errors;
                const errorMessages: string[] = [];
                Object.keys(errors).forEach(key => {
                  if (Array.isArray(errors[key])) {
                    errors[key].forEach((msg: string) => {
                      errorMessages.push(`${key}: ${msg}`);
                    });
                  } else {
                    errorMessages.push(`${key}: ${errors[key]}`);
                  }
                });
                errorMessage = errorMessages.join('\n') || errorMessage;
              } else if (error.error.message) {
                errorMessage = error.error.message;
              }
            }
            
            this.snackBar.open(errorMessage, 'Close', { 
              duration: 7000,
              panelClass: ['error-snackbar']
            });
          }
        });
      }
  }

  cancel(): void {
    this.router.navigate(['/landlord/properties']);
  }

  getFormErrors(): any {
    const errors: any = {};
    Object.keys(this.propertyForm.controls).forEach(key => {
      const control = this.propertyForm.get(key);
      if (control && control.errors) {
        errors[key] = control.errors;
      }
    });
    return errors;
  }
}

