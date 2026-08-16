import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

import { Product } from '../../dashboard.models';

@Component({
  selector: 'app-product-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-summary.component.html',
  styleUrls: ['./product-summary.component.css']
})
export class ProductSummaryComponent {
  @Input({ required: true }) products: readonly Product[] = [];
}
