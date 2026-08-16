import { CommonModule } from '@angular/common';
import { Component, OnInit, signal, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastController } from '@ionic/angular/standalone';

import { AdminCostPayload, AdminCostService } from '../../core/services/admin-cost.service';
import { OperationalCost } from '../../core/models/app.models';

@Component({
  selector: 'app-dashboard-costs',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard-costs.component.html',
  styleUrls: ['./dashboard-costs.component.css']
})
export class DashboardCostsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  constructor(private readonly costSvc: AdminCostService, private readonly toastController: ToastController) {}

  readonly costs = signal<OperationalCost[]>([]);
  readonly editingId = signal<number | null>(null);
  readonly isSubmitting = signal(false);

  readonly form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    categoria: ['', [Validators.required]],
    monto: [0, [Validators.required, Validators.min(0)]],
    fecha: [''],
    descripcion: [''],
    estado: ['activo', [Validators.required]]
  });

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.costSvc.loadCosts().subscribe({
      next: costs => this.costs.set(costs),
      error: async ({ error }) => this.presentToast(error?.error ?? 'No fue posible cargar costos.', 'danger')
    });
  }

  startCreate(): void {
    this.editingId.set(null);
    this.form.reset({ nombre: '', categoria: '', monto: 0, fecha: '', descripcion: '', estado: 'activo' });
  }

  edit(cost: OperationalCost): void {
    this.editingId.set(cost.id);
    this.form.patchValue({
      nombre: cost.nombre,
      categoria: cost.categoria,
      monto: cost.monto,
      fecha: this.toLocalDateTime(cost.fecha),
      descripcion: cost.descripcion ?? '',
      estado: cost.estado
    });
  }

  async save(): Promise<void> {
    if (this.form.invalid || this.isSubmitting()) return;
    this.isSubmitting.set(true);
    const value = this.form.getRawValue();
    const payload: AdminCostPayload = {
      nombre: value.nombre ?? '',
      categoria: value.categoria ?? '',
      monto: Number(value.monto ?? 0),
      fecha: value.fecha ? new Date(value.fecha).toISOString() : undefined,
      descripcion: value.descripcion ?? '',
      estado: value.estado ?? 'activo'
    };

    const request$ = this.editingId() ? this.costSvc.updateCost(this.editingId() as number, payload) : this.costSvc.createCost(payload);
    request$.subscribe({
      next: async () => {
        await this.presentToast(this.editingId() ? 'Costo actualizado.' : 'Costo creado.', 'success');
        this.refresh();
        this.startCreate();
        this.isSubmitting.set(false);
      },
      error: async ({ error }) => {
        await this.presentToast(error?.error ?? 'No fue posible guardar el costo.', 'danger');
        this.isSubmitting.set(false);
      }
    });
  }

  async remove(cost: OperationalCost): Promise<void> {
    if (!window.confirm(`¿Eliminar el costo ${cost.nombre}?`)) return;
    this.costSvc.deleteCost(cost.id).subscribe({
      next: async () => {
        await this.presentToast('Costo eliminado.', 'success');
        this.refresh();
      },
      error: async ({ error }) => this.presentToast(error?.error ?? 'No fue posible eliminar el costo.', 'danger')
    });
  }

  private toLocalDateTime(value: string): string {
    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }

  private async presentToast(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({ message, duration: 1800, color, position: 'top' });
    await toast.present();
  }
}
