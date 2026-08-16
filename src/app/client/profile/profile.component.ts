import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface MenuItem { icon: string; label: string; sub: string; }

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent {
  constructor(private auth: AuthService) {}

  get user() { return this.auth.user(); }

  readonly menu: MenuItem[] = [
    { icon: 'fa-location-dot',    label: 'Mis direcciones',      sub: 'Gestiona tus direcciones de entrega' },
    { icon: 'fa-rectangle-list',  label: 'Mis órdenes',          sub: 'Historial de compras' },
    { icon: 'fa-bell',            label: 'Notificaciones',        sub: 'Preferencias de alertas' },
    { icon: 'fa-lock',            label: 'Seguridad',             sub: 'Contraseña y acceso' },
    { icon: 'fa-circle-question', label: 'Ayuda',                 sub: 'Centro de soporte' },
  ];

  logout() { this.auth.logout(); }
}
