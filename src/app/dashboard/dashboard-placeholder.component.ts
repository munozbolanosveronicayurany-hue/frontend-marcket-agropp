import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard-placeholder',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard-placeholder.component.html',
  styleUrls: ['./dashboard-placeholder.component.css']
})
export class DashboardPlaceholderComponent {
  private readonly route = inject(ActivatedRoute);

  readonly title = this.route.snapshot.data['title'] ?? 'Módulo en preparación';
  readonly description = this.route.snapshot.data['description'] ?? 'Este espacio aún no tiene una vista funcional.';
  readonly ctaLabel = this.route.snapshot.data['ctaLabel'] ?? '';
  readonly ctaRoute = this.route.snapshot.data['ctaRoute'] ?? '';
}