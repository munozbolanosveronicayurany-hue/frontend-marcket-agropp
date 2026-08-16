import { CommonModule } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { DashboardSidebarComponent } from './components/dashboard-sidebar/dashboard-sidebar.component';
import { NavigationItem } from './dashboard.models';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    DashboardSidebarComponent,
    RouterOutlet
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly auth = inject(AuthService);

  constructor() {
    this.syncSection(this.router.url);
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(event => this.syncSection(event.urlAfterRedirects));
  }

  readonly userName = computed(() => this.auth.user()?.nombre ?? 'Administrador');
  readonly activeSection = signal('Dashboard');
  readonly currentRoute = signal(this.router.url);

  readonly navigationItems: readonly NavigationItem[] = [
    { label: 'Dashboard', icon: 'grid', route: '/dashboard/home' },
    {
      label: 'Gestion comercial',
      icon: 'briefcase',
      children: [
        { label: 'Gestion de Usuarios', icon: 'users', route: '/dashboard/users' },
        { label: 'Gestion de Productos', icon: 'box', route: '/dashboard/products' },
        { label: 'Ordenes', icon: 'receipt', route: '/dashboard/orders' },
        { label: 'Costos', icon: 'coin', route: '/dashboard/costs' }
      ]
    },
    {
      label: 'Analitica',
      icon: 'chart',
      children: [
        { label: 'Reportes', icon: 'chart', route: '/dashboard/reports' }
      ]
    },
    {
      label: 'Sistema',
      icon: 'gear',
      children: [
        { label: 'Configuracion', icon: 'gear', route: '/dashboard/settings' }
      ]
    }
  ];

  private syncSection(url: string): void {
    this.currentRoute.set(url);
    this.activeSection.set(this.findActiveLabel(this.navigationItems, url) ?? 'Dashboard');
  }

  private findActiveLabel(items: readonly NavigationItem[], url: string): string | null {
    for (const item of items) {
      if (item.route && url.startsWith(item.route)) {
        return item.label;
      }
      if (item.children?.length) {
        const child = this.findActiveLabel(item.children, url);
        if (child) {
          return child;
        }
      }
    }
    return null;
  }

  async signOut(): Promise<void> {
    this.auth.logout();
  }
}
