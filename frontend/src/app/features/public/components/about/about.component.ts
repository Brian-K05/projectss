import { Component } from '@angular/core';

@Component({
  selector: 'app-about',
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.scss']
})
export class AboutComponent {
  features = [
    {
      icon: 'home',
      title: 'Property Listings',
      description: 'Browse rental and sale properties in Tacloban City'
    },
    {
      icon: 'security',
      title: 'Secure Platform',
      description: 'Verified landlords and secure transactions for peace of mind'
    },
    {
      icon: 'support_agent',
      title: '24/7 Support',
      description: 'Our team is always ready to help you find your perfect property'
    },
    {
      icon: 'verified_user',
      title: 'Verified Landlords',
      description: 'All landlords are verified and approved by our admin team'
    },
    {
      icon: 'search',
      title: 'Advanced Search',
      description: 'Filter by location, price, bedrooms, and more to find exactly what you need'
    },
    {
      icon: 'payments',
      title: 'Easy Transactions',
      description: 'Simple rental requests and bidding system for seamless property acquisition'
    }
  ];

  stats = [
    { value: '500+', label: 'Properties Listed' },
    { value: '300+', label: 'Happy Tenants' },
    { value: '150+', label: 'Active Landlords' },
    { value: '100%', label: 'Tacloban Coverage' }
  ];
}

