import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Order } from '../models/app.models';

export interface OrderCreatePayload {
  id_usuario?: number;
  costo_envio?: number;
  items: { id_producto: number; cantidad: number }[];
}

export interface OrderUpdatePayload {
  estado?: Order['estado'];
  comprobante_pago?: string;
  costo_envio?: number;
  items?: { id_producto: number; cantidad: number }[];
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly _orders = signal<Order[]>([]);
  readonly orders = this._orders.asReadonly();
  constructor(private http: HttpClient) {}
  loadOrders() { return this.http.get<Order[]>('/api/orders/').pipe(tap(orders => this._orders.set(orders))); }
  loadOrder(orderId: number) { return this.http.get<Order>(`/api/orders/${orderId}/`).pipe(tap(order => this.upsertOrder(order))); }
  createOrder(payload: OrderCreatePayload | { id_producto: number; cantidad: number }[]) {
    const request = Array.isArray(payload) ? { items: payload } : payload;
    return this.http.post<Order>('/api/orders/', request).pipe(tap(order => this.upsertOrder(order)));
  }
  updateOrder(orderId: number, payload: OrderUpdatePayload) { return this.http.patch<Order>(`/api/orders/${orderId}/`, payload).pipe(tap(order => this.upsertOrder(order))); }
  deleteOrder(orderId: number) { return this.http.delete<{ message: string }>(`/api/orders/${orderId}/`).pipe(tap(() => this.removeOrder(orderId))); }

  private upsertOrder(order: Order): void {
    this._orders.update(current => {
      const index = current.findIndex(item => item.id === order.id);
      if (index === -1) {
        return [order, ...current];
      }
      const next = [...current];
      next[index] = order;
      return next;
    });
  }

  private removeOrder(orderId: number): void {
    this._orders.update(current => current.filter(order => order.id !== orderId));
  }
}
