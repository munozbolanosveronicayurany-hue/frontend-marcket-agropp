import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models/app.models';

const STATUS_LABEL: Record<Order['estado'], string> = {
  pendiente:   'Pendiente',
  verificando: 'Verificando',
  pagado:      'Pagado',
  enviado:     'En camino',
  entregado:   'Entregado',
  cancelado:   'Cancelado',
};

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css']
})
export class OrdersComponent implements OnInit {
  constructor(private orderSvc: OrderService) {}

  readonly orders   = computed(() => this.orderSvc.orders());
  readonly selected = signal<Order | null>(null);

  ngOnInit(): void { this.orderSvc.loadOrders().subscribe(); }

  label(s: Order['estado']) { return STATUS_LABEL[s]; }
  select(o: Order)  { this.selected.set(o); }
  back()            { this.selected.set(null); }

  totalOrder(o: Order): number {
    return o.detalles?.reduce((sum, d) => sum + d.precio_unitario * d.cantidad, 0) ?? 0;
  }

  readonly steps: Order['estado'][] = ['pendiente','verificando','pagado','enviado','entregado'];
  stepIdx(estado: Order['estado']) { return this.steps.indexOf(estado); }
}
