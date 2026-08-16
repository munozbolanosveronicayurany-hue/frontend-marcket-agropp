import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

import { CostItem } from '../../dashboard.models';

@Component({
  selector: 'app-monthly-costs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './monthly-costs.component.html',
  styleUrls: ['./monthly-costs.component.css']
})
export class MonthlyCostsComponent {
  @Input({ required: true }) costs: readonly CostItem[] = [];
  @Input() totalLabel = '$0';
}
