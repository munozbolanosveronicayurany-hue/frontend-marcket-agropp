import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject } from '@angular/core';

import { AdminCostService } from '../core/services/admin-cost.service';
import { AdminUserService } from '../core/services/admin-user.service';
import { OrderService } from '../core/services/order.service';
import { ProductService } from '../core/services/product.service';
import { MetricCardComponent } from './components/metric-card/metric-card.component';
import { MonthlyCostsComponent } from './components/monthly-costs/monthly-costs.component';
import { ProductSummaryComponent } from './components/product-summary/product-summary.component';
import { RecentOrdersComponent } from './components/recent-orders/recent-orders.component';
import { SalesChartComponent } from './components/sales-chart/sales-chart.component';
import { CostItem, MetricCard, Order, Product } from './dashboard.models';

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [CommonModule, MetricCardComponent, SalesChartComponent, RecentOrdersComponent, ProductSummaryComponent, MonthlyCostsComponent],
  templateUrl: './dashboard-home.component.html',
  styleUrls: ['./dashboard-home.component.css']
})
export class DashboardHomeComponent implements OnInit {
  private readonly orderSvc = inject(OrderService);
  private readonly productSvc = inject(ProductService);
  private readonly userSvc = inject(AdminUserService);
  private readonly costSvc = inject(AdminCostService);

  readonly metrics = computed<readonly MetricCard[]>(() => {
    const orders = this.orderSvc.orders();
    const users = this.userSvc.users();
    const costs = this.costSvc.costs();
    const totalRevenue = orders.reduce((sum, order) => sum + this.orderTotal(order), 0);
    const totalCosts = costs.reduce((sum, cost) => sum + Number(cost.monto || 0), 0);
    const todayRevenue = orders
      .filter(order => this.isSameDay(order.fecha, new Date()))
      .reduce((sum, order) => sum + this.orderTotal(order), 0);

    return [
      { title: 'Ventas Hoy', value: this.currency(todayRevenue), helper: 'Desde órdenes registradas hoy', icon: 'cart', tone: 'mint' },
      { title: 'Total Órdenes', value: this.integer(orders.length), helper: 'Listado real del backend', icon: 'cube', tone: 'aqua' },
      { title: 'Ingresos', value: this.currency(totalRevenue), helper: 'Suma de totales de órdenes', icon: 'money', tone: 'teal' },
      { title: 'Clientes', value: this.integer(users.length), helper: 'Usuarios activos de la aplicación', icon: 'people', tone: 'amber' },
      { title: 'Costos del Mes', value: this.currency(totalCosts), helper: 'Registro operativo actual', icon: 'team', tone: 'orange' }
    ];
  });

  readonly chartPoints = computed(() => {
    const orders = this.orderSvc.orders();
    const days = 14;
    const points: number[] = [];
    for (let offset = days - 1; offset >= 0; offset--) {
      const bucket = new Date();
      bucket.setHours(0, 0, 0, 0);
      bucket.setDate(bucket.getDate() - offset);
      const bucketKey = this.dayKey(bucket);
      const dailyTotal = orders
        .filter(order => this.dayKey(new Date(order.fecha)) === bucketKey)
        .reduce((sum, order) => sum + this.orderTotal(order), 0);
      points.push(Math.round(dailyTotal));
    }
    return points.some(value => value > 0) ? points : [0, 1];
  });

  readonly revenueTrendLabel = computed(() => {
    const points = this.chartPoints();
    if (points.length < 2) {
      return 'Sin datos suficientes';
    }
    const first = points[0] || 0;
    const last = points[points.length - 1] || 0;
    if (first === 0 && last === 0) {
      return 'Sin ventas en 14 días';
    }
    if (first === 0) {
      return '+100% vs inicio';
    }
    const variation = Math.round(((last - first) / first) * 100);
    const sign = variation > 0 ? '+' : '';
    return `${sign}${variation}% vs inicio`; 
  });

  readonly recentOrders = computed<readonly Order[]>(() =>
    this.orderSvc.orders().slice(0, 5).map(order => ({
      id: `#${String(order.id).padStart(6, '0')}`,
      customer: order.usuario_nombre || `Usuario ${order.id_usuario}`,
      total: this.currency(this.orderTotal(order)),
      date: new Date(order.fecha).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })
    }))
  );

  readonly products = computed<readonly Product[]>(() =>
    this.productSvc.products()
      .slice()
      .sort((a, b) => b.precio - a.precio)
      .slice(0, 5)
      .map(product => ({
        name: product.nombre,
        variety: product.origen || product.categoria?.nombre || 'Sin origen',
        weight: product.peso || 'Sin peso',
        cost: this.currency(product.precio),
        eta: `Stock ${product.stock}`
      }))
  );

  readonly costs = computed<readonly CostItem[]>(() => {
    const colors = ['#439aaa', '#f2b443', '#72b9ac', '#e07a5f', '#6b8afd'];
    return this.costSvc.costs().slice(0, 5).map((cost, index) => ({
      label: cost.nombre,
      value: this.currency(cost.monto),
      color: colors[index % colors.length]
    }));
  });

  readonly totalCostsLabel = computed(() => {
    const total = this.costSvc.costs().reduce((sum, cost) => sum + Number(cost.monto || 0), 0);
    return this.currency(total);
  });

  ngOnInit(): void {
    this.orderSvc.loadOrders().subscribe({ error: () => {} });
    this.productSvc.loadAdminProducts().subscribe({ error: () => this.productSvc.loadProducts().subscribe({ error: () => {} }) });
    this.userSvc.loadUsers().subscribe({ error: () => {} });
    this.costSvc.loadCosts().subscribe({ error: () => {} });
  }

  private orderTotal(order: { total?: number; subtotal?: number; costo_envio?: number }): number {
    if (typeof order.total === 'number') {
      return order.total;
    }
    return Number(order.subtotal || 0) + Number(order.costo_envio || 0);
  }

  private currency(value: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value || 0);
  }

  private integer(value: number): string {
    return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(value || 0);
  }

  private dayKey(value: Date): string {
    return `${value.getFullYear()}-${value.getMonth() + 1}-${value.getDate()}`;
  }

  private isSameDay(value: string, target: Date): boolean {
    const date = new Date(value);
    return date.getFullYear() === target.getFullYear() && date.getMonth() === target.getMonth() && date.getDate() === target.getDate();
  }
}