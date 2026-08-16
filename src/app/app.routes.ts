import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Auth
  { path: 'login',           loadComponent: () => import('./login.component').then(m => m.LoginComponent) },
  { path: 'register',        loadComponent: () => import('./register.component').then(m => m.RegisterComponent) },
  { path: 'forgot-password', loadComponent: () => import('./auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent) },

  // Client app (bottom-nav shell)
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./client/client-shell.component').then(m => m.ClientShellComponent),
    children: [
      { path: '',        redirectTo: 'home', pathMatch: 'full' },
      { path: 'home',    loadComponent: () => import('./client/home/home.component').then(m => m.HomeComponent) },
      { path: 'catalog', loadComponent: () => import('./client/catalog/catalog.component').then(m => m.CatalogComponent) },
      { path: 'cart',    loadComponent: () => import('./client/cart/cart.component').then(m => m.CartComponent) },
      { path: 'orders',  loadComponent: () => import('./client/orders/orders.component').then(m => m.OrdersComponent) },
      { path: 'profile', loadComponent: () => import('./client/profile/profile.component').then(m => m.ProfileComponent) },
    ]
  },

  // Admin dashboard
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent),
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', loadComponent: () => import('./dashboard/dashboard-home.component').then(m => m.DashboardHomeComponent) },
      { path: 'users', loadComponent: () => import('./dashboard/users/dashboard-users.component').then(m => m.DashboardUsersComponent) },
      { path: 'products', loadComponent: () => import('./dashboard/products/dashboard-products.component').then(m => m.DashboardProductsComponent) },
      { path: 'orders', loadComponent: () => import('./dashboard/orders/dashboard-orders.component').then(m => m.DashboardOrdersComponent) },
      { path: 'costs', loadComponent: () => import('./dashboard/costs/dashboard-costs.component').then(m => m.DashboardCostsComponent) },
      { path: 'reports', loadComponent: () => import('./dashboard/dashboard-placeholder.component').then(m => m.DashboardPlaceholderComponent), data: { title: 'Reportes', description: 'Indicadores, analítica y exportación de reportes del negocio.' } },
      { path: 'settings', loadComponent: () => import('./dashboard/dashboard-placeholder.component').then(m => m.DashboardPlaceholderComponent), data: { title: 'Configuración', description: 'Preferencias del panel, seguridad y ajustes de operación.', ctaLabel: 'Abrir perfil', ctaRoute: '/app/profile' } }
    ]
  },

  { path: '**', redirectTo: 'login' }
];
