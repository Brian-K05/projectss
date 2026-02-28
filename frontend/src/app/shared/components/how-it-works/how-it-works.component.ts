import { Component } from '@angular/core';

@Component({
  selector: 'app-how-it-works',
  templateUrl: './how-it-works.component.html',
  styleUrls: ['./how-it-works.component.scss']
})
export class HowItWorksComponent {
  steps = [
    {
      number: 1,
      title: 'Browse Properties',
      description: 'Explore our extensive collection of rental and sale properties',
      icon: 'search'
    },
    {
      number: 2,
      title: 'Submit Request or Bid',
      description: 'Submit a rental request or place a bid on properties you like',
      icon: 'send'
    },
    {
      number: 3,
      title: 'Get Approved',
      description: 'Wait for landlord approval on your request or bid',
      icon: 'check_circle'
    },
    {
      number: 4,
      title: 'Move In',
      description: 'Complete the process and move into your new property',
      icon: 'home'
    }
  ];
}

