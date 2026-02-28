import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.registerForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      password_confirmation: ['', [Validators.required]],
      role: ['tenant', [Validators.required]],
      phone: ['']
    }, {
      validators: this.passwordMatchValidator
    });
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('password_confirmation');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
    }
    return null;
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.loading = true;
      this.authService.register(this.registerForm.value).subscribe({
        next: (response) => {
          this.loading = false;
          
          // Show success message
          this.snackBar.open('Registration successful! Redirecting...', 'Close', {
            duration: 2000,
            panelClass: ['success-snackbar']
          });
          
          // Get user from response or service
          const user = response?.user || this.authService.getUser();
          
          // Navigate based on role
          setTimeout(() => {
            if (user?.role === 'admin') {
              this.router.navigate(['/admin/dashboard']).catch(() => {
                this.router.navigate(['/']);
              });
            } else {
              // Redirect tenants and landlords to home page
              this.router.navigate(['/']);
            }
          }, 500);
        },
        error: (error) => {
          this.loading = false;
          
          let errorMessage = 'Registration failed';
          
          if (error.error) {
            // Handle validation errors (422)
            if (error.error.errors) {
              const errors = error.error.errors;
              const errorMessages: string[] = [];
              
              // Collect all validation errors
              Object.keys(errors).forEach(key => {
                if (Array.isArray(errors[key])) {
                  errorMessages.push(...errors[key]);
                } else {
                  errorMessages.push(errors[key]);
                }
              });
              
              errorMessage = errorMessages.join(', ') || 'Validation failed';
            } else if (error.error.message) {
              errorMessage = error.error.message;
            }
          } else if (error.message) {
            errorMessage = error.message;
          }
          
          // Check if account was actually created (status 201 but error in response)
          if (error.status === 201 || error.status === 0) {
            // Account might have been created despite error
            this.snackBar.open('Account may have been created. Please try logging in.', 'Close', {
              duration: 5000,
              panelClass: ['warning-snackbar']
            });
            setTimeout(() => {
              this.router.navigate(['/auth/login']);
            }, 2000);
          } else {
            this.snackBar.open(errorMessage, 'Close', {
              duration: 7000,
              panelClass: ['error-snackbar']
            });
          }
        }
      });
    }
  }
}

