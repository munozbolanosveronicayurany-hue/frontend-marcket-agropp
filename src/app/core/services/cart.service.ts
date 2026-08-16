import { Injectable, signal, computed } from '@angular/core';
import { CartItem, Product } from '../models/app.models';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly _items = signal<CartItem[]>([]);

  readonly items    = this._items.asReadonly();
  readonly count    = computed(() => this._items().reduce((s, i) => s + i.cantidad, 0));
  readonly subtotal = computed(() => this._items().reduce((s, i) => s + i.product.precio * i.cantidad, 0));

  add(product: Product, cantidad = 1): void {
    this._items.update(items => {
      const existing = items.find(i => i.product.id === product.id);
      if (existing) {
        return items.map(i => i.product.id === product.id ? { ...i, cantidad: i.cantidad + cantidad } : i);
      }
      return [...items, { product, cantidad }];
    });
  }

  remove(productId: number): void {
    this._items.update(items => items.filter(i => i.product.id !== productId));
  }

  updateQuantity(productId: number, cantidad: number): void {
    if (cantidad < 1) { this.remove(productId); return; }
    this._items.update(items => items.map(i => i.product.id === productId ? { ...i, cantidad } : i));
  }

  clear(): void {
    this._items.set([]);
  }
}
