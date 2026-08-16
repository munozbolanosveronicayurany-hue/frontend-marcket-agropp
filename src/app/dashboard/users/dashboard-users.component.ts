import { CommonModule } from '@angular/common';
import { Component, OnInit, signal, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastController } from '@ionic/angular/standalone';

import { AdminUserPayload, AdminUserService } from '../../core/services/admin-user.service';
import { User } from '../../core/models/app.models';

@Component({
  selector: 'app-dashboard-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard-users.component.html',
  styleUrls: ['./dashboard-users.component.css']
})
export class DashboardUsersComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  constructor(private readonly userSvc: AdminUserService, private readonly toastController: ToastController) {}

  readonly users = signal<User[]>([]);
  readonly editingId = signal<number | null>(null);
  readonly isSubmitting = signal(false);

  readonly form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    correo: ['', [Validators.required, Validators.email]],
    id_rol: [2, [Validators.required, Validators.min(1)]],
    estado: [true],
    contrasena: ['']
  });

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.userSvc.loadUsers().subscribe({
      next: users => this.users.set(users),
      error: async ({ error }) => this.presentToast(error?.error ?? 'No fue posible cargar usuarios.', 'danger')
    });
  }

  startCreate(): void {
    this.editingId.set(null);
    this.form.reset({ nombre: '', correo: '', id_rol: 2, estado: true, contrasena: '' });
  }

  edit(user: User): void {
    this.editingId.set(user.id);
    this.form.patchValue({ nombre: user.nombre, correo: user.correo, id_rol: user.id_rol, estado: user.estado, contrasena: '' });
  }

  async save(): Promise<void> {
    if (this.form.invalid || this.isSubmitting()) return;
    this.isSubmitting.set(true);
    const value = this.form.getRawValue();
    if (!this.editingId() && !(value.contrasena ?? '').trim()) {
      await this.presentToast('La contraseña es obligatoria para crear un usuario.', 'danger');
      this.isSubmitting.set(false);
      return;
    }
    const payload: AdminUserPayload = {
      nombre: value.nombre ?? '',
      correo: value.correo ?? '',
      id_rol: Number(value.id_rol ?? 2),
      estado: Boolean(value.estado),
      contrasena: value.contrasena ?? ''
    };

    const request$ = this.editingId()
      ? this.userSvc.updateUser(this.editingId() as number, payload)
      : this.userSvc.createUser(payload);

    request$.subscribe({
      next: async () => {
        await this.presentToast(this.editingId() ? 'Usuario actualizado.' : 'Usuario creado.', 'success');
        this.refresh();
        this.startCreate();
        this.isSubmitting.set(false);
      },
      error: async ({ error }) => {
        await this.presentToast(error?.error ?? 'No fue posible guardar el usuario.', 'danger');
        this.isSubmitting.set(false);
      }
    });
  }

  async remove(user: User): Promise<void> {
    if (!window.confirm(`¿Eliminar a ${user.nombre}?`)) return;
    this.userSvc.deleteUser(user.id).subscribe({
      next: async () => {
        await this.presentToast('Usuario eliminado.', 'success');
        this.refresh();
      },
      error: async ({ error }) => this.presentToast(error?.error ?? 'No fue posible eliminar el usuario.', 'danger')
    });
  }

  roleLabel(idRol: number): string {
    return idRol === 1 ? 'Administrador' : 'Cliente';
  }

  private async presentToast(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({ message, duration: 1800, color, position: 'top' });
    await toast.present();
  }
}
