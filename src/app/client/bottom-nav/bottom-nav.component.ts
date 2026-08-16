import { Component, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../core/services/cart.service';

interface NavItem { label: string; icon: string; route: string; }

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './bottom-nav.component.html',
  styleUrls: ['./bottom-nav.component.css']
})
export class BottomNavComponent {
  constructor(private cart: CartService) {}

  get cartCount(): number { return this.cart.count(); }

  readonly items: NavItem[] = [
    { label: 'Inicio',    icon: 'fa-house',           route: '/app/home' },
    { label: 'Catálogo',  icon: 'fa-magnifying-glass', route: '/app/catalog' },
    { label: 'Carrito',   icon: 'fa-basket-shopping',  route: '/app/cart' },
    { label: 'Órdenes',   icon: 'fa-rectangle-list',   route: '/app/orders' },
    { label: 'Perfil',    icon: 'fa-circle-user',      route: '/app/profile' },
  ];
}
