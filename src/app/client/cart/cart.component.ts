import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';

type CheckoutStep = 'cart' | 'address' | 'payment' | 'confirm';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent {
  constructor(private cart: CartService, private orderSvc: OrderService) {}

  readonly items    = computed(() => this.cart.items());
  readonly subtotal = computed(() => this.cart.subtotal());
  readonly shipping = 5000;
  readonly total    = computed(() => this.cart.subtotal() + (this.items().length > 0 ? this.shipping : 0));
  readonly step     = signal<CheckoutStep>('cart');

  remove(id: number)                { this.cart.remove(id); }
  update(id: number, delta: number) {
    const item = this.items().find(i => i.product.id === id);
    if (item) this.cart.updateQuantity(id, item.cantidad + delta);
  }
  goTo(s: CheckoutStep)            { this.step.set(s); }
  placeOrder() {
    const items = this.items().map(item => ({ id_producto: item.product.id, cantidad: item.cantidad }));
    this.orderSvc.createOrder(items).subscribe({
      next: () => { this.cart.clear(); this.step.set('confirm'); },
      error: () => { /* conserva el carrito para reintentar */ }
    });
  }
  isDone(s: string): boolean {
    const order: CheckoutStep[] = ['cart','address','payment','confirm'];
    return order.indexOf(this.step()) > order.indexOf(s as CheckoutStep);
  }
}
