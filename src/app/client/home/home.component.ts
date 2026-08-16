import { Component, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { Product } from '../../core/models/app.models';

interface Banner { label: string; tag: string; color: string; }

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  constructor(private productSvc: ProductService, private cart: CartService) {}

  readonly featured = computed(() => this.productSvc.products().slice(0, 4));
  readonly bannerIdx = signal(0);

  readonly banners: Banner[] = [
    { label: 'Café directo del productor hasta tu casa',  tag: 'Ver catálogo', color: '#1F7A8C' },
    { label: 'Oferta especial — 50% OFF en molidos',      tag: 'Ver oferta',   color: '#6B3F2A' },
    { label: 'Nuevas variedades Geisha & Honey',          tag: 'Descubrir',    color: '#2d6a4f' },
  ];

  nextBanner() { this.bannerIdx.update(i => (i + 1) % this.banners.length); }
  prevBanner() { this.bannerIdx.update(i => (i - 1 + this.banners.length) % this.banners.length); }

  addToCart(p: Product) { this.cart.add(p); }

  stars(n: number) { return Array(n).fill(0); }
}
