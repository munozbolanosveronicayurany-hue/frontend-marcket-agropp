import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-sales-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sales-chart.component.html',
  styleUrls: ['./sales-chart.component.css']
})
export class SalesChartComponent {
  @Input({ required: true }) points: readonly number[] = [];
  @Input() trendLabel = 'Sin variación';
  @Input() title = 'Ventas - Últimos 30 días';

  get polylinePoints(): string {
    if (!this.points.length) {
      return '';
    }

    const maxPoint = Math.max(...this.points);
    const step = 100 / (this.points.length - 1);

    return this.points
      .map((point, index) => `${index * step},${100 - (point / maxPoint) * 86}`)
      .join(' ');
  }
}
