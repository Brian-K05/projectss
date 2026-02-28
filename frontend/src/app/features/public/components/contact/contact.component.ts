import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss']
})
export class ContactComponent {
  contactForm: FormGroup;
  submitting = false;

  contactInfo = [
    {
      icon: 'email',
      title: 'Email',
      value: 'info@propertyrental.com',
      link: 'mailto:info@propertyrental.com'
    },
    {
      icon: 'phone',
      title: 'Phone',
      value: '+63 123 456 7890',
      link: 'tel:+631234567890'
    },
    {
      icon: 'location_on',
      title: 'Address',
      value: '123 Business Street, Tacloban City, Leyte, Philippines',
      link: null
    },
    {
      icon: 'schedule',
      title: 'Business Hours',
      value: 'Monday - Friday: 9:00 AM - 6:00 PM',
      link: null
    }
  ];

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.contactForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      subject: ['', [Validators.required]],
      message: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  onSubmit(): void {
    if (this.contactForm.valid) {
      this.submitting = true;
      
      // Simulate form submission
      setTimeout(() => {
        this.submitting = false;
        this.snackBar.open('Thank you for your message! We will get back to you soon.', 'Close', {
          duration: 5000,
          panelClass: ['success-snackbar']
        });
        this.contactForm.reset();
      }, 1500);
    } else {
      this.snackBar.open('Please fill in all required fields correctly.', 'Close', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
    }
  }
}

