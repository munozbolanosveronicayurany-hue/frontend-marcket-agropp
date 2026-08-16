import { Component, Input } from '@angular/core';

import { MetricCard } from '../../dashboard.models';

@Component({
  selector: 'app-metric-card',
  standalone: true,
  templateUrl: './metric-card.component.html',
  styleUrls: ['./metric-card.component.css']
})
export class MetricCardComponent {
  @Input({ required: true }) metric!: MetricCard;

  get toneClass(): string {
    return `metric--${this.metric.tone}`;
  }
}
