import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';

export interface Statistics {
  totalProperties: number;
  activeLandlords: number;
  happyTenants: number;
  propertiesRented: number;
  propertiesSold: number;
}

@Component({
  selector: 'app-statistics',
  templateUrl: './statistics.component.html',
  styleUrls: ['./statistics.component.scss']
})
export class StatisticsComponent implements OnInit, OnChanges {
  @Input() stats: Statistics = {
    totalProperties: 0,
    activeLandlords: 0,
    happyTenants: 0,
    propertiesRented: 0,
    propertiesSold: 0
  };

  displayedStats = [
    { label: 'Properties Available', value: 0, icon: 'home', key: 'totalProperties' },
    { label: 'Active Landlords', value: 0, icon: 'business', key: 'activeLandlords' },
    { label: 'Happy Tenants', value: 0, icon: 'people', key: 'happyTenants' },
    { label: 'Properties Rented', value: 0, icon: 'key', key: 'propertiesRented' }
  ];

  ngOnInit(): void {
    this.animateCounters();
  }

  ngOnChanges(): void {
    this.updateDisplayedStats();
    this.animateCounters();
  }

  private updateDisplayedStats(): void {
    this.displayedStats[0].value = this.stats.totalProperties;
    this.displayedStats[1].value = this.stats.activeLandlords;
    this.displayedStats[2].value = this.stats.happyTenants;
    this.displayedStats[3].value = this.stats.propertiesRented;
  }

  private animateCounters(): void {
    this.displayedStats.forEach(stat => {
      const target = stat.value;
      const duration = 2000; // 2 seconds
      const increment = target / (duration / 16); // 60fps
      let current = 0;

      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          stat.value = target;
          clearInterval(timer);
        } else {
          stat.value = Math.floor(current);
        }
      }, 16);
    });
  }
}

