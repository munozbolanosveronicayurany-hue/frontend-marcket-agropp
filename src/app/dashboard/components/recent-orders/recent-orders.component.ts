import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

import { Order } from '../../dashboard.models';

@Component({
  selector: 'app-recent-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recent-orders.component.html',
  styleUrls: ['./recent-orders.component.css']
})
export class RecentOrdersComponent {
  @Input({ required: true }) orders: readonly Order[] = [];
}
