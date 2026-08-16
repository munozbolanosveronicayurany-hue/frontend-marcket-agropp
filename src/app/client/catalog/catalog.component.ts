import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { Product } from '../../core/models/app.models';

type SortKey = 'nombre' | 'precio_asc' | 'precio_desc';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './catalog.component.html',
  styleUrls: ['./catalog.component.css']
})
export class CatalogComponent {
  constructor(private productSvc: ProductService, private cart: CartService) {}

  readonly search     = signal('');
  readonly activeFilter = signal<string>('Todos');
  readonly sort       = signal<SortKey>('nombre');

  readonly filters = ['Todos', 'Grano', 'Molido', 'Cápsulas', 'Especial'];

  readonly results = computed(() => {
    let list = this.productSvc.products();

    const q = this.search().toLowerCase().trim();
    if (q) list = list.filter(p => p.nombre.toLowerCase().includes(q) || p.origen?.toLowerCase().includes(q));

    const f = this.activeFilter();
    if (f !== 'Todos') list = list.filter(p => p.categoria?.nombre === f);

    const s = this.sort();
    if (s === 'precio_asc')  list = [...list].sort((a, b) => a.precio - b.precio);
    if (s === 'precio_desc') list = [...list].sort((a, b) => b.precio - a.precio);
    if (s === 'nombre')      list = [...list].sort((a, b) => a.nombre.localeCompare(b.nombre));

    return list;
  });

  addToCart(p: Product) { this.cart.add(p); }
  stars(n: number)      { return Array(n).fill(0); }
}
